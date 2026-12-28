"""Problem details prefer the Markdown package when a database copy is damaged."""

import os
import tempfile
from pathlib import Path

from django.test import TestCase, override_settings
from django.contrib.auth.models import User
from rest_framework.test import APIClient

from backend.judge import problem_package
from backend.judge.models import Problem


class ProblemStatementSourceTests(TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        settings_override = override_settings(DMOJ_PROBLEM_DATA_ROOT=str(self.root))
        settings_override.enable()
        self.addCleanup(settings_override.disable)
        self.problem = Problem.objects.create(
            code='SOURCE_TEST', name='Source test', description='Công thức $ và $ bị lỗi', is_public=True
        )
        self.api = APIClient()

    def test_package_markdown_takes_precedence(self):
        statement_dir = self.root / self.problem.code / 'statement'
        statement_dir.mkdir(parents=True)
        source = 'Cho hai số $A$ và $B$. Tính $A+B$.'
        (statement_dir / 'statement.md').write_text(source, encoding='utf-8')

        response = self.api.get(f'/api/v2/problem/{self.problem.code}')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['data']['object']['description'], source)

    def test_database_description_remains_fallback_without_package(self):
        response = self.api.get(f'/api/v2/problem/{self.problem.code}')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['data']['object']['description'], self.problem.description)

    def test_authoring_api_opens_database_description_without_package(self):
        self.api.force_authenticate(user=User.objects.create_user('legacy_admin', is_staff=True))
        response = self.api.get(f'/api/v1/problems/{self.problem.code}')
        self.assertEqual(response.data['data']['statement']['markdown'], self.problem.description)

    def test_last_saved_validator_is_returned_after_language_change(self):
        self.api.force_authenticate(user=User.objects.create_user('validator_admin', is_staff=True))
        url = f'/api/v1/problems/{self.problem.code}/validator'
        self.api.post(url, {'code': '// cpp', 'filename': 'validator.cpp'}, format='json')
        os.utime(self.root / self.problem.code / 'validators' / 'validator.cpp', (1, 1))
        self.api.post(url, {'code': '# py', 'filename': 'validator.py'}, format='json')
        self.assertEqual(self.api.get(url).data['data']['filename'], 'validator.py')

    def test_authoring_api_saves_markdown_for_problem_detail(self):
        staff = User.objects.create_user('statement_admin', is_staff=True)
        self.api.force_authenticate(user=staff)
        source = '# Đề mới\nTính $A+B$.'

        saved = self.api.put(
            f'/api/v1/problems/{self.problem.code}/statement',
            {'markdown': source, 'html': source}, format='json'
        )
        detail = self.api.get(f'/api/v2/problem/{self.problem.code}')

        self.assertEqual(saved.status_code, 200)
        self.assertEqual(detail.data['data']['object']['description'], source)
        self.assertEqual(
            (self.root / self.problem.code / 'statement' / 'statement.md').read_text(encoding='utf-8'),
            source
        )


class ProblemCheckerTypeTests(TestCase):
    """problem.yml switches the checker; a leftover checker file must not."""

    setUp = ProblemStatementSourceTests.setUp

    def post(self, **body):
        self.api.force_authenticate(user=User.objects.get_or_create(username='checker_admin', is_staff=True)[0])
        return self.api.post(f'/api/v1/problems/{self.problem.code}/checker', body, format='json')

    def test_checker_file_alone_stays_inactive(self):
        folder = self.root / self.problem.code / 'checkers'
        folder.mkdir(parents=True)
        (folder / 'checker.cpp').write_text('int main() { return 0; }', encoding='utf-8')
        self.assertEqual(problem_package.get_checker_type(self.problem.code), 'standard')

    def test_saving_switches_type_and_keeps_other_settings(self):
        folder = self.root / self.problem.code
        folder.mkdir()
        (folder / 'problem.yml').write_text('code: X\nchecker: "standard"\nvalidator: standard\n', encoding='utf-8')
        source = 'int main() { return 1; }'
        self.assertEqual(self.post(type='custom', code=source).status_code, 200)
        self.assertEqual(problem_package.get_checker_type(self.problem.code), 'custom')
        self.assertEqual((folder / 'problem.yml').read_text(encoding='utf-8'),
                         'code: X\nchecker: custom\nvalidator: standard\n')
        self.assertEqual(self.post(type='float').status_code, 200)
        self.assertEqual(problem_package.get_checker(self.problem.code),
                         {'type': 'float', 'filename': 'checker.cpp', 'code': source})

    def test_unusable_checkers_are_rejected(self):
        for body in ({'type': 'custom', 'code': '// comment only'}, {'type': 'other'},
                     {'type': 'custom', 'code': 'int main() {}', 'filename': 'checker.exe'}):
            self.assertEqual(self.post(**body).status_code, 400, body)
        self.assertEqual(problem_package.get_checker_type(self.problem.code), 'standard')
