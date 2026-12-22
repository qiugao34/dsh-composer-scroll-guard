/**
 * Composer scroll guard.
 *
 * The composer's editor is its own scroll box. Once the draft is long enough to
 * scroll, reaching the top or bottom keeps chaining the wheel into the page
 * behind it. This module stops that at the scroll box itself:
 *
 *   1. `overscroll-behavior-y: contain` on the element that really owns
 *      `scrollTop` (the class rule plus an inline fallback);
 *   2. a wheel listener scoped to the editor that, per event, walks up to that
 *      same element and cancels only the boundary cases.
 *
 * It is deliberately independent of any other plugin: no quote state, no
 * composer UI, nothing but the scroll behaviour.
 */
window.__ModuleLoader__.load({
  id: 'dsh-composer-scroll-guard',
  factory() {
    const EDITOR_SELECTOR = '[data-composer-input]'
    const GUARD_CLASS = 'dsh-scroll-guard'
    const STYLE_ID = 'dsh-scroll-guard-style'

    let boundEditor = null
    let wheelHandler = null
    let taggedBox = null
    let taggedPrevious = ''
    let rebindTimer = 0

    function ensureStyle() {
      if (document.getElementById(STYLE_ID)) return
      const style = document.createElement('style')
      style.id = STYLE_ID
      style.textContent = '.' + GUARD_CLASS + '{overscroll-behavior-y:contain;}'
      document.head.appendChild(style)
    }

    /** Nearest ancestor of `start` that is genuinely scrollable. */
    function scrollerOf(start) {
      let node = start && start.nodeType === 1 ? start : (start && start.parentElement) || null
      while (node && node !== document.body) {
        try {
          const style = window.getComputedStyle(node)
          const overflowY = style.overflowY
          if ((overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') &&
            node.scrollHeight > node.clientHeight + 1) {
            return node
          }
        } catch (error) {
          /* keep walking */
        }
        node = node.parentElement
      }
      return null
    }

    function tag(box) {
      if (!box || box === taggedBox) return
      untag()
      taggedBox = box
      try {
        ensureStyle()
        box.classList.add(GUARD_CLASS)
        taggedPrevious = box.style.overscrollBehaviorY
        box.style.overscrollBehaviorY = 'contain'
      } catch (error) {
        taggedPrevious = ''
      }
    }

    function untag() {
      if (!taggedBox) return
      try {
        taggedBox.classList.remove(GUARD_CLASS)
        taggedBox.style.overscrollBehaviorY = taggedPrevious
      } catch (error) {
        /* ignore */
      }
      taggedBox = null
      taggedPrevious = ''
    }

    function onWheel(event) {
      const scroller = scrollerOf(event.target)
      if (!scroller) return
      tag(scroller)
      const atTop = scroller.scrollTop <= 0
      const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1
      if ((atTop && event.deltaY < 0) || (atBottom && event.deltaY > 0)) {
        event.preventDefault()
        event.stopPropagation()
      }
    }

    function unbind() {
      if (boundEditor && wheelHandler) {
        try {
          boundEditor.removeEventListener('wheel', wheelHandler, false)
        } catch (error) {
          /* ignore */
        }
      }
      boundEditor = null
      wheelHandler = null
      untag()
    }

    /** Re-bind when the composer re-renders a fresh editor element. */
    function bind() {
      const editor = document.querySelector(EDITOR_SELECTOR)
      if (!editor) {
        if (boundEditor) unbind()
        return
      }
      if (editor === boundEditor && boundEditor.isConnected) {
        tag(scrollerOf(editor))
        return
      }
      unbind()
      boundEditor = editor
      wheelHandler = onWheel
      try {
        editor.addEventListener('wheel', wheelHandler, { passive: false })
      } catch (error) {
        wheelHandler = null
      }
      tag(scrollerOf(editor))
    }

    function apply(ctx) {
      ctx.effect(() => {
        bind()
        rebindTimer = window.setInterval(bind, 1000)
        return () => {
          if (rebindTimer !== 0) {
            window.clearInterval(rebindTimer)
            rebindTimer = 0
          }
          unbind()
          const style = document.getElementById(STYLE_ID)
          if (style && style.parentElement) style.parentElement.removeChild(style)
        }
      })
    }

    return { apply }
  },
})
