import { Injectable } from '@nestjs/common';
import type { Publisher, PublishResult, PublishTargetContext } from './publisher.interface';
import { PublishError } from './publisher.interface';

const GRAPH_API_VERSION = 'v21.0';
const GRAPH_BASE = `https://graph.facebook.com/${GRAPH_API_VERSION}`;

interface GraphErrorResponse {
  error?: { message?: string };
}

// Real Meta Graph API calls. Requires the post's media to be reachable at a
// public URL — in production that's the configured S3/CDN or PUBLIC_API_URL;
// in a sandbox without one, Meta's servers can't fetch it and publishing will
// fail with a clear provider error, same as it would for a misconfigured
// deployment.
@Injectable()
export class MetaPublisher implements Publisher {
  async publish(context: PublishTargetContext): Promise<PublishResult> {
    const { account } = context;
    if (account.platform === 'INSTAGRAM') {
      return this.publishToInstagram(context);
    }
    if (account.platform === 'FACEBOOK') {
      return this.publishToFacebook(context);
    }
    throw new PublishError(`MetaPublisher does not support platform ${account.platform}`);
  }

  private async publishToInstagram(context: PublishTargetContext): Promise<PublishResult> {
    const { post, account, accessToken, captionOverride } = context;
    const media = post.media[0]?.media;
    if (!media) {
      throw new PublishError('Instagram requires at least one image or video');
    }

    const mediaUrlField = media.type === 'VIDEO' ? 'video_url' : 'image_url';
    const container = await this.postForm<{ id: string }>(
      `${GRAPH_BASE}/${account.externalAccountId}/media`,
      {
        [mediaUrlField]: media.url,
        caption: captionOverride ?? post.caption ?? '',
        access_token: accessToken,
      },
    );

    const published = await this.postForm<{ id: string }>(
      `${GRAPH_BASE}/${account.externalAccountId}/media_publish`,
      { creation_id: container.id, access_token: accessToken },
    );

    return { externalPostId: published.id };
  }

  private async publishToFacebook(context: PublishTargetContext): Promise<PublishResult> {
    const { post, account, accessToken, captionOverride } = context;
    const caption = captionOverride ?? post.caption ?? '';
    const media = post.media[0]?.media;

    if (media) {
      const result = await this.postForm<{ id: string; post_id?: string }>(
        `${GRAPH_BASE}/${account.externalAccountId}/photos`,
        { url: media.url, caption, access_token: accessToken, published: 'true' },
      );
      return { externalPostId: result.post_id ?? result.id };
    }

    const result = await this.postForm<{ id: string }>(
      `${GRAPH_BASE}/${account.externalAccountId}/feed`,
      { message: caption, access_token: accessToken },
    );
    return { externalPostId: result.id };
  }

  private async postForm<T>(url: string, params: Record<string, string>): Promise<T> {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(params),
    });

    const body = (await response.json().catch(() => ({}))) as T & GraphErrorResponse;
    if (!response.ok) {
      throw new PublishError(body.error?.message ?? `Meta Graph API error (${response.status})`);
    }
    return body;
  }
}
