from django.contrib.auth.models import User
from django.utils import timezone
from backend.judge.models import Profile as JudgeProfile
from ..models import UserProfile
from .rating import get_user_rating

def get_or_create_profile(user):
    prof, _ = UserProfile.objects.get_or_create(
        user=user,
        defaults={
            'display_name': user.get_full_name() or user.username,
            'country': ''
        }
    )
    # Check if judge.models.Profile exists to sync rating/about
    try:
        jp = JudgeProfile.objects.filter(user=user).first()
        if jp and not prof.bio and jp.about:
            prof.bio = jp.about
            prof.save(update_fields=['bio'])
    except Exception:
        pass
    return prof

def get_profile_data(username):
    user = User.objects.filter(username=username).first()
    if not user:
        return None

    prof = UserProfile.objects.filter(user=user).first()
    if prof is None:
        prof = UserProfile(user=user, display_name=user.get_full_name() or user.username, country='')
    
    rating_info = get_user_rating(user)
    jp = JudgeProfile.objects.filter(user=user).first()
    is_verified = bool(jp and jp.is_verified)
    judge_bio = jp.about if jp else ''

    # Solved count
    solved_count = 0
    try:
        from backend.judge.models import Submission
        solved_count = Submission.objects.filter(user__user=user, result='AC').values('problem').distinct().count()
    except Exception:
        pass

    return {
        'user_id': user.id,
        'username': user.username,
        'display_name': prof.display_name or user.get_full_name() or user.username,
        'avatar': prof.avatar or '',
        'cover': prof.cover or '',
        'bio': prof.bio or judge_bio,
        'country': prof.country or '',
        'school': prof.school or '',
        'organization': prof.organization or '',
        'website': prof.website or '',
        'github': prof.github or '',
        'created_at': prof.created_at.isoformat() if prof.created_at else user.date_joined.isoformat(),
        'last_seen': prof.last_seen.isoformat() if prof.last_seen else (user.last_login.isoformat() if user.last_login else ''),
        'rating': rating_info['rating'],
        'rank': rating_info['rank'],
        'solved_count': solved_count,
        'is_verified': is_verified,
        'is_staff': user.is_staff or user.is_superuser,
    }

def update_profile(user, data):
    prof = get_or_create_profile(user)
    fields = ['display_name', 'bio', 'country', 'school', 'organization', 'website', 'github', 'avatar', 'cover']
    updated = []
    for f in fields:
        if f in data:
            setattr(prof, f, data[f])
            updated.append(f)
    if updated:
        prof.last_seen = timezone.now()
        updated.append('last_seen')
        prof.save(update_fields=updated)
    return prof
