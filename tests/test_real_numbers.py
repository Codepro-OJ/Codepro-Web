"""Pages show counts and ratings from the real tables, never the hand-typed columns."""
import re
from pathlib import Path

from django.contrib.auth.models import User
from django.test import TestCase

from backend.community.models import Group, GroupMember
from backend.judge.models import Organization, Profile
from backend.organizations.models import OrganizationMember, OrganizationRole
from backend.ranking.models.rating import UserRating

ROOT = Path(__file__).resolve().parent.parent


class RealNumbersTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='typed_rating', password='test-password')
        self.profile, _ = Profile.objects.get_or_create(user=self.user)
        Profile.objects.filter(pk=self.profile.pk).update(rating=3200, display_rank='Legendary Grandmaster')

    def ranking_row(self):
        return self.client.get('/api/v1/rankings/global/').json()['items'][0]

    def test_member_counts_ignore_the_stored_column(self):
        org = Organization.objects.create(name='Org', slug='org', short_name='ORG', member_count=12540)
        role = OrganizationRole.objects.create(organization=org, name='Member')
        OrganizationMember.objects.create(organization=org, user=self.user, role=role)
        banned = User.objects.create_user(username='banned', password='test-password')
        OrganizationMember.objects.create(organization=org, user=banned, role=role, status='banned')
        group = Group.objects.create(name='Group', slug='group', owner=self.profile, member_count=128)
        GroupMember.objects.create(group=group, user=self.profile, role='owner')

        self.assertRegex(self.client.get('/api/v2/organizations').content.decode(), r'"member_count":\s*1\b')
        groups = self.client.get('/api/v1/community/groups').json()['data']['objects']
        self.assertEqual([item['member_count'] for item in groups], [1])

    def test_user_who_never_competed_is_unrated(self):
        row = self.ranking_row()
        self.assertEqual((row['rating'], row['tier']), (0, 'Unrated'))
        overview = self.client.get('/api/v1/users/typed_rating').json()
        self.assertEqual(overview['rating']['rating'], 0)

    def test_rating_from_a_contest_is_shown(self):
        UserRating.objects.update_or_create(
            user=self.user, defaults={'current_rating': 1450, 'max_rating': 1500, 'contests_participated': 1})
        row = self.ranking_row()
        self.assertEqual((row['rating'], row['tier']), (1450, 'Specialist'))

    def test_frontend_tiers_match_the_backend(self):
        source = (ROOT / 'apps/frontend/src/lib/rating.ts').read_text(encoding='utf-8')
        tiers = re.findall(r"min: (\d+), name: '([^']+)', badge: '(\w+)', color: 'var\((--tier-\w+)\)'", source)
        self.assertEqual(len(tiers), 11)  # ten tiers and Unrated
        theme = (ROOT / 'frontend/css/global/theme.css').read_text(encoding='utf-8')
        for minimum, name, badge, token in tiers:
            info = UserRating.get_tier_info(int(minimum))
            self.assertEqual((info['tier'], info['badge']), (name, badge))
            if int(minimum) > 1:
                self.assertNotEqual(UserRating.get_tier_info(int(minimum) - 1)['tier'], name)
            self.assertEqual(theme.count(f'{token}: #'), 2, f'{token} needs a light and a dark colour')
