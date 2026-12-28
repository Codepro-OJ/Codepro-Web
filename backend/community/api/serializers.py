from rest_framework import serializers
from backend.community.models import (
    Post, Comment, ForumCategory, Thread, ThreadPost,
    Reaction, Follow, Group, GroupMember, Conversation, Message,
    Notification, Report
)

# The *_count columns on these models are caches that can drift, so the API counts the rows.
def count_likes(target_type, obj):
    return Reaction.objects.filter(target_type=target_type, target_id=obj.id).count()

class PostSerializer(serializers.ModelSerializer):
    like_count = serializers.SerializerMethodField()
    comment_count = serializers.SerializerMethodField()
    author_username = serializers.CharField(source='author.user.username', read_only=True)
    author_rank = serializers.CharField(source='author.earned_rank', read_only=True)
    author_rating = serializers.IntegerField(source='author.earned_rating', read_only=True)

    class Meta:
        model = Post
        fields = [
            'id', 'author_username', 'author_rank', 'author_rating',
            'title', 'slug', 'content', 'summary', 'tags',
            'is_pinned', 'like_count', 'comment_count', 'view_count',
            'created_at', 'updated_at'
        ]

    def get_like_count(self, obj):
        return count_likes('post', obj)

    def get_comment_count(self, obj):
        return obj.comments.filter(is_hidden=False).count()

class CommentSerializer(serializers.ModelSerializer):
    like_count = serializers.SerializerMethodField()
    author_username = serializers.CharField(source='author.user.username', read_only=True)
    author_rank = serializers.CharField(source='author.earned_rank', read_only=True)

    class Meta:
        model = Comment
        fields = [
            'id', 'post', 'author_username', 'author_rank',
            'content', 'parent', 'like_count', 'created_at', 'updated_at'
        ]

    def get_like_count(self, obj):
        return count_likes('comment', obj)

class ForumCategorySerializer(serializers.ModelSerializer):
    thread_count = serializers.SerializerMethodField()
    post_count = serializers.SerializerMethodField()

    class Meta:
        model = ForumCategory
        fields = ['id', 'name', 'slug', 'description', 'icon', 'order', 'thread_count', 'post_count']

    def get_thread_count(self, obj):
        return obj.threads.filter(is_hidden=False).count()

    def get_post_count(self, obj):
        return ThreadPost.objects.filter(thread__category=obj, thread__is_hidden=False, is_hidden=False).count()

class ThreadPostSerializer(serializers.ModelSerializer):
    like_count = serializers.SerializerMethodField()
    author_username = serializers.CharField(source='author.user.username', read_only=True)
    author_rank = serializers.CharField(source='author.earned_rank', read_only=True)

    class Meta:
        model = ThreadPost
        fields = ['id', 'thread', 'author_username', 'author_rank', 'content', 'is_solution', 'like_count', 'created_at']

    def get_like_count(self, obj):
        return count_likes('thread_post', obj)

class ThreadListSerializer(serializers.ModelSerializer):
    reply_count = serializers.SerializerMethodField()
    author_username = serializers.CharField(source='author.user.username', read_only=True)
    author_rank = serializers.CharField(source='author.earned_rank', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_slug = serializers.CharField(source='category.slug', read_only=True)

    class Meta:
        model = Thread
        fields = [
            'id', 'category_name', 'category_slug', 'author_username', 'author_rank',
            'title', 'is_pinned', 'is_locked', 'view_count', 'reply_count',
            'last_activity_at', 'created_at'
        ]

    def get_reply_count(self, obj):
        return obj.posts.filter(is_hidden=False).count()

class ThreadDetailSerializer(serializers.ModelSerializer):
    reply_count = serializers.SerializerMethodField()
    author_username = serializers.CharField(source='author.user.username', read_only=True)
    author_rank = serializers.CharField(source='author.earned_rank', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_slug = serializers.CharField(source='category.slug', read_only=True)
    posts = ThreadPostSerializer(many=True, read_only=True)

    class Meta:
        model = Thread
        fields = [
            'id', 'category_name', 'category_slug', 'author_username', 'author_rank',
            'title', 'content', 'is_pinned', 'is_locked', 'view_count', 'reply_count',
            'posts', 'last_activity_at', 'created_at'
        ]

    get_reply_count = ThreadListSerializer.get_reply_count

class GroupSerializer(serializers.ModelSerializer):
    member_count = serializers.SerializerMethodField()
    owner_username = serializers.CharField(source='owner.user.username', read_only=True)

    class Meta:
        model = Group
        fields = ['id', 'name', 'slug', 'description', 'avatar_url', 'owner_username', 'is_private', 'member_count', 'created_at']

    def get_member_count(self, obj):
        return obj.members.count()

class NotificationSerializer(serializers.ModelSerializer):
    sender_username = serializers.CharField(source='sender.user.username', read_only=True)

    class Meta:
        model = Notification
        fields = ['id', 'notification_type', 'sender_username', 'title', 'message', 'link', 'is_read', 'created_at']

class MessageSerializer(serializers.ModelSerializer):
    sender_username = serializers.CharField(source='sender.user.username', read_only=True)

    class Meta:
        model = Message
        fields = ['id', 'conversation', 'sender_username', 'content', 'is_read', 'created_at']

class ConversationSerializer(serializers.ModelSerializer):
    p1 = serializers.CharField(source='participant_1.user.username', read_only=True)
    p2 = serializers.CharField(source='participant_2.user.username', read_only=True)
    last_message = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = ['id', 'p1', 'p2', 'updated_at', 'last_message']

    def get_last_message(self, obj):
        last = obj.messages.order_by('-created_at').first()
        return MessageSerializer(last).data if last else None

class ReportSerializer(serializers.ModelSerializer):
    reporter_username = serializers.CharField(source='reporter.user.username', read_only=True)

    class Meta:
        model = Report
        fields = ['id', 'reporter_username', 'target_type', 'target_id', 'reason', 'details', 'status', 'created_at']
