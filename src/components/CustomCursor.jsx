import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Copy, Check, MoveHorizontal, Sparkles } from 'lucide-react';

/**
 * Dynamic Custom Mouse Cursor (Osmo-inspired)
 * Changes shape, icon, and label automatically based on nearest [data-cursor] attribute.
 * Modes: 'default' | 'hero' | 'view' | 'pointer' | 'drag' | 'copy' | 'copied'
 */
export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [cursorState, setCursorState] = useState({ mode: 'default', label: '' });
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return;

    document.body.classList.add('custom-cursor-active');

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { x: pos.x, y: pos.y };
    let rafId;

    const onMouseMove = (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      setIsVisible(true);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      }

      const target = e.target instanceof Element ? e.target.closest('[data-cursor]') : null;
      if (target) {
        const mode = target.getAttribute('data-cursor') || 'pointer';
        const label = target.getAttribute('data-cursor-label') || '';
        setCursorState((prev) =>
          prev.mode === mode && prev.label === label ? prev : { mode, label }
        );
      } else {
        const interactive = e.target instanceof Element ? e.target.closest('a, button') : null;
        const nextMode = interactive ? 'pointer' : 'default';
        setCursorState((prev) =>
          prev.mode === nextMode && prev.label === '' ? prev : { mode: nextMode, label: '' }
        );
      }
    };

    const onMouseLeave = () => setIsVisible(false);
    const onMouseEnter = () => setIsVisible(true);

    const onMouseDown = () => {
      if (ringRef.current) ringRef.current.style.scale = '0.86';
    };

    const onMouseUp = () => {
      if (ringRef.current) ringRef.current.style.scale = '1';
    };

    // Custom event so copy button can momentarily swap cursor to "COPIED!"
    const onCustomCursorOverride = (e) => {
      const { mode, label } = e.detail || {};
      if (mode) setCursorState({ mode, label: label || '' });
    };

    const renderLoop = () => {
      ringPos.x += (pos.x - ringPos.x) * 0.14;
      ringPos.y += (pos.y - ringPos.y) * 0.14;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(renderLoop);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('cursor:override', onCustomCursorOverride);
    rafId = requestAnimationFrame(renderLoop);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('cursor:override', onCustomCursorOverride);
    };
  }, []);

  const hasLabel =
    cursorState.mode === 'hero' ||
    cursorState.mode === 'view' ||
    cursorState.mode === 'drag' ||
    cursorState.mode === 'copy' ||
    cursorState.mode === 'copied';

  const renderContent = () => {
    switch (cursorState.mode) {
      case 'hero':
        return (
          <>
            <Sparkles size={12} />
            <span>{cursorState.label || 'EXPLORE 3D'}</span>
          </>
        );
      case 'view':
        return (
          <>
            <span>{cursorState.label || 'VIEW'}</span>
            <ArrowUpRight size={13} />
          </>
        );
      case 'drag':
        return (
          <>
            <MoveHorizontal size={13} />
            <span>{cursorState.label || 'SCROLL'}</span>
          </>
        );
      case 'copy':
        return (
          <>
            <Copy size={12} />
            <span>{cursorState.label || 'COPY'}</span>
          </>
        );
      case 'copied':
        return (
          <>
            <Check size={13} />
            <span>{cursorState.label || 'COPIED'}</span>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <div
        ref={dotRef}
        className={`custom-cursor-dot ${!isVisible || hasLabel ? 'is-hidden' : ''}`}
        aria-hidden="true"
      />
      <div
        ref={ringRef}
        className={`custom-cursor-ring is-${cursorState.mode} ${hasLabel ? 'has-label' : ''} ${
          !isVisible ? 'is-hidden' : ''
        }`}
        aria-hidden="true"
      >
        <div className="cursor-label">{renderContent()}</div>
      </div>
    </>
  );
}
