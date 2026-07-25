import { Badge } from '@/components/ui/badge';
import type { PostStatus } from '@app/types';

const STATUS_LABELS: Record<PostStatus, string> = {
  DRAFT: 'Brouillon',
  SCHEDULED: 'Programmé',
  PUBLISHING: 'Publication…',
  PUBLISHED: 'Publié',
  FAILED: 'Erreur',
  CANCELLED: 'Annulé',
};

const STATUS_VARIANTS: Record<
  PostStatus,
  'default' | 'secondary' | 'success' | 'destructive' | 'outline'
> = {
  DRAFT: 'outline',
  SCHEDULED: 'secondary',
  PUBLISHING: 'default',
  PUBLISHED: 'success',
  FAILED: 'destructive',
  CANCELLED: 'outline',
};

export function PostStatusBadge({ status }: { status: PostStatus }) {
  return <Badge variant={STATUS_VARIANTS[status]}>{STATUS_LABELS[status]}</Badge>;
}
