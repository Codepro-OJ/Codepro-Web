"""A problem's own checker decides the verdict; a broken checker never counts as a wrong answer."""

import os
import shutil
import sys
import tempfile
import unittest
from unittest import mock

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from checker.custom import CheckerError, CustomChecker
from checker.float import FloatChecker
from worker.compiler import WorkerCompiler
from worker.executor import JobExecutor
from worker.job import JudgeJob

# Accepts any two numbers with the right sum.
ANY_SPLIT = '''#include "testlib.h"
int main(int argc, char* argv[]) {
    registerTestlibCmd(argc, argv);
    long long total = inf.readLong();
    long long a = ouf.readLong(), b = ouf.readLong();
    if (a + b != total) quitf(_wa, "sum is %lld", a + b);
    quitf(_ok, "good split");
}
'''


class FloatCheckerTests(unittest.TestCase):
    def test_nan_is_never_accepted(self):
        self.assertFalse(FloatChecker.check_float('nan', '3.5')[0])
        self.assertTrue(FloatChecker.check_float('3.5000001', '3.5')[0])


@unittest.skipUnless(shutil.which('g++'), 'g++ is required')
class CustomCheckerTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = temporary.name
        self.problem = os.path.join(self.root, 'problems', 'SPLIT')
        for name in ('cases', 'checkers'):
            os.makedirs(os.path.join(self.problem, name))
        self.write('cases/01.in', '10\n')
        self.write('cases/01.out', '4 6\n')
        self.executor = JobExecutor(os.path.join(self.root, 'problems'), os.path.join(self.root, 'storage'))

    def write(self, name, text):
        with open(os.path.join(self.problem, name), 'w', encoding='utf-8') as handle:
            handle.write(text)

    def judge(self, source, checker_type='custom'):
        return self.executor.execute_job(JudgeJob(
            job_id='t1', problem_code='SPLIT', language='python', source_code=source,
            time_limit_sec=3.0, checker_type=checker_type))

    def test_verdicts_follow_the_problem_checker(self):
        self.write('checkers/checker.cpp', ANY_SPLIT)
        self.assertEqual(self.judge('print(1, 9)').verdict, 'AC')
        self.assertEqual(self.judge('print(1, 9)', 'standard').verdict, 'WA')
        for wrong in ('print(1, 8)', 'print("x", 9)', 'print(1)', 'print(1, 9, 5)'):
            self.assertEqual(self.judge(wrong).verdict, 'WA', wrong)

    def test_checker_is_built_once_per_source(self):
        self.write('checkers/checker.cpp', ANY_SPLIT)
        compiler = WorkerCompiler(os.path.join(self.root, 'cache'))
        first = compiler.compile_checker(self.problem)
        with mock.patch.object(compiler.compiler, 'compile', side_effect=AssertionError('rebuilt')):
            self.assertEqual(compiler.compile_checker(self.problem), first)
        self.write('checkers/checker.cpp', ANY_SPLIT + '// v2\n')
        self.assertNotEqual(compiler.compile_checker(self.problem), first)

    def test_broken_checkers_are_system_errors(self):
        self.assertEqual(self.judge('print(1, 9)').verdict, 'SE')  # no checker file
        self.write('checkers/checker.cpp', 'int main() { return missing_name; }')
        result = self.judge('print(1, 9)')
        self.assertEqual(result.verdict, 'SE')
        self.assertIn('missing_name', result.checker_output)
        self.assertNotIn('missing_name', result.error_message + result.compiler_output)
        self.write('checkers/checker.cpp', 'int main() { return 7; }')
        self.assertEqual(self.judge('print(1, 9)').verdict, 'SE')

    def test_python_checker_does_not_see_manager_token(self):
        self.write('checkers/checker.py', 'import os, sys\nsys.exit(1 if "JUDGE_AUTH_TOKEN" in os.environ else 0)\n')
        with mock.patch.dict(os.environ, {'JUDGE_AUTH_TOKEN': 'secret'}):
            self.assertEqual(self.judge('print(0)').verdict, 'AC')

    def test_timeout_is_a_checker_error(self):
        self.write('checkers/checker.py', 'while True: pass\n')
        with self.assertRaises(CheckerError):
            CustomChecker.run_custom(os.path.join(self.problem, 'checkers', 'checker.py'), '', '', '', time_limit_sec=0.5)


if __name__ == '__main__':
    unittest.main()
