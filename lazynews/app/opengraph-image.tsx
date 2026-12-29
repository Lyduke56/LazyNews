import { ImageResponse } from 'next/og';

// The preview card shown when a link to the site is shared. Rendered once at
// build time; Next adds the og:image tags for it.

export const alt = 'LazyNews: banger headlines, minus the doomscroll';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const TOPICS = ['World', 'Philippines', 'Politics', 'Business', 'Technology', 'Sports'];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #F4EEE0 0%, #efe3cc 60%, #F6E0B5 100%)',
          color: '#32302f',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: '#32302f',
              color: '#F6E0B5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 34,
              fontWeight: 700,
            }}
          >
            L
          </div>
          <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: 1 }}>LazyNews</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1.5, maxWidth: 980 }}>
            Banger headlines, minus the doomscroll.
          </div>
          <div style={{ fontSize: 32, color: '#6b5a45', maxWidth: 940 }}>
            The day&apos;s biggest stories from global and Philippine newsrooms, ranked and summarized.
          </div>
        </div>

        <div style={{ display: 'flex', gap: 14 }}>
          {TOPICS.map((topic) => (
            <div
              key={topic}
              style={{
                display: 'flex',
                padding: '10px 22px',
                borderRadius: 999,
                border: '2px solid #d2cac5',
                background: 'rgba(255,255,255,0.6)',
                fontSize: 24,
                color: '#6b5a45',
              }}
            >
              {topic}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
