'use client';

import { useEffect } from 'react';
import Button from '@/components/ui/Button';

declare global {
  interface Window {
    Kakao: {
      init: (key: string) => void;
      isInitialized: () => boolean;
      Share: {
        sendDefault: (options: Record<string, unknown>) => void;
      };
    };
  }
}

interface KakaoShareProps {
  title: string;
  description: string;
  imageUrl?: string;
  url: string;
}

export default function KakaoShare({ title, description, imageUrl, url }: KakaoShareProps) {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js';
    script.async = true;
    script.onload = () => {
      const key = process.env.NEXT_PUBLIC_KAKAO_JS_KEY;
      if (key && window.Kakao && !window.Kakao.isInitialized()) {
        window.Kakao.init(key);
      }
    };
    document.head.appendChild(script);
  }, []);

  const handleShare = () => {
    if (!window.Kakao?.isInitialized?.()) {
      // 카카오 미설정 시 클립보드 복사 폴백
      navigator.clipboard.writeText(url).then(() => {
        alert('링크가 복사되었습니다!');
      });
      return;
    }

    window.Kakao.Share.sendDefault({
      objectType: 'feed',
      content: {
        title,
        description,
        imageUrl: imageUrl || `${process.env.NEXT_PUBLIC_SITE_URL}/og/default.png`,
        link: { mobileWebUrl: url, webUrl: url },
      },
      buttons: [
        {
          title: '나도 해보기',
          link: { mobileWebUrl: process.env.NEXT_PUBLIC_SITE_URL || url, webUrl: process.env.NEXT_PUBLIC_SITE_URL || url },
        },
      ],
    });
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      alert('링크가 복사되었습니다!');
    } catch {
      // 클립보드 API 미지원 시
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      alert('링크가 복사되었습니다!');
    }
  };

  return (
    <div className="flex gap-2">
      <Button onClick={handleShare} variant="secondary" size="sm" className="flex-1">
        카카오톡 공유
      </Button>
      <Button onClick={handleCopyLink} variant="outline" size="sm" className="flex-1">
        링크 복사
      </Button>
    </div>
  );
}
