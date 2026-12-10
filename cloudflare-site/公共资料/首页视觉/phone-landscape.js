(() => {
  const portraitPhone = matchMedia('(orientation: portrait) and (max-width: 600px) and (hover: none) and (pointer: coarse)');
  if (!portraitPhone.matches && !matchMedia('(hover: none) and (pointer: coarse)').matches) return;

  const notice = document.createElement('dialog');
  notice.className = 'phone-rotation-dialog';
  notice.setAttribute('aria-labelledby', 'phone-rotation-title');
  notice.setAttribute('aria-describedby', 'phone-rotation-description');
  notice.innerHTML = '<div class="phone-rotation-icon" aria-hidden="true"></div>' +
    '<h1 id="phone-rotation-title">请将手机横过来</h1>' +
    '<p id="phone-rotation-description">横屏后会自动继续。<br>如果画面没有转动，请关闭竖屏方向锁定。</p>';
  notice.addEventListener('cancel', event => event.preventDefault());

  function updateOrientation() {
    if (portraitPhone.matches && !notice.open) {
      document.body.append(notice);
      notice.showModal();
    } else if (!portraitPhone.matches && notice.open) {
      notice.close();
    }
  }

  portraitPhone.addEventListener('change', updateOrientation);
  window.addEventListener('pageshow', updateOrientation);
  updateOrientation();
})();
