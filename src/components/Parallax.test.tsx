import {fireEvent, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {
  computeParallaxOffset,
  ParallaxAmbientOrbs,
  ParallaxLayer,
  ParallaxSection,
} from '@/components/Parallax';

describe('GPU parallax engine', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('computes bounded vertical parallax offsets relative to viewport center', () => {
    expect(computeParallaxOffset(0, 800, 0.25)).toBe(0);
    expect(computeParallaxOffset(200, 800, 0.25)).toBe(50);
    expect(computeParallaxOffset(-200, 800, -0.2)).toBe(40);
    expect(computeParallaxOffset(5000, 800, 0.5, 140)).toBe(140);
  });

  it('updates layer translate3d transform on scroll when motion is allowed', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(16);
      return 1;
    });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());

    render(
      <ParallaxSection>
        <ParallaxLayer speed={0.3} data-testid="layer-bg">
          <div>Background Layer</div>
        </ParallaxLayer>
      </ParallaxSection>,
    );

    const layer = screen.getByTestId('layer-bg');
    vi.spyOn(layer, 'getBoundingClientRect').mockReturnValue({
      top: 100,
      height: 400,
      bottom: 500,
      left: 0,
      right: 1000,
      width: 1000,
      x: 0,
      y: 100,
      toJSON: () => ({}),
    });

    Object.defineProperty(window, 'innerHeight', {value: 800, configurable: true});
    fireEvent.scroll(window);

    expect(layer.style.transform).toContain('translate3d(');
  });

  it('disables scroll translation when prefers-reduced-motion is active', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    render(
      <ParallaxSection>
        <ParallaxLayer speed={0.35} data-testid="layer-reduced">
          <div>Static Layer</div>
        </ParallaxLayer>
      </ParallaxSection>,
    );

    const layer = screen.getByTestId('layer-reduced');
    fireEvent.scroll(window);
    expect(layer.style.transform).toBe('translate3d(0px, 0px, 0px)');
  });

  it('renders ParallaxSection themes and ParallaxAmbientOrbs variants cleanly', () => {
    const {container} = render(
      <ParallaxSection theme="vital">
        <ParallaxAmbientOrbs variant="vital" />
        <p>Themed Parallax Content</p>
      </ParallaxSection>,
    );
    expect(container.querySelector('section')).toHaveClass('bg-gradient-vital');
    expect(screen.getByText('Themed Parallax Content')).toBeInTheDocument();
  });
});
