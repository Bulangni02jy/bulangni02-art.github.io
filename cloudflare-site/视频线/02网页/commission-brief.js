(() => {
 'use strict';

 function createBrief({ review = false, onAccept, onClose, onTurn } = {}) {
  const template = document.createElement('template');
  template.innerHTML = `<dialog class="brief-dialog" id="briefDialog" aria-labelledby="briefTitle">
 <div class="brief-toolbar"><span>拍摄任务</span><button id="closeBrief" aria-label="收起委托简报">收起 ×</button></div>
 <article class="brief-content">
  <div class="gameplay-page-stack"><div class="brief-pages" data-briefing-copy>
  <section class="brief-page is-current">
  <h2 id="briefTitle" tabindex="-1">老屋纪念短片</h2>
  <div class="brief-specs"><span>影像委托 · 十四天制作期</span><span>交付：第十四天晚上10点</span></div>
  <div class="brief-letter-copy"><p class="brief-salutation">致即将开拍的你：</p>
  <p>一位老人即将搬离住了多年的老屋。她的家人找到你，希望为她留下一部纪念短片。</p>
  <p>屋里还留着一些用了很久的东西。你要了解它们的来历，听听与它们有关的往事，再决定哪些画面和声音值得放进片子。</p>
  </div>
  </section>
  <section class="brief-page" inert>
  <h2 id="briefProcessTitle" tabindex="-1">拍摄材料与方式</h2>
  <div class="brief-letter-copy">
  <p>家人已经整理了一些照片与说明，也可以帮你协调到访。接下来的十四天，你可以用AI制作影像，也可以选择实拍，在现场观察与记录。</p>
  <p>老人将在第十天搬家。如果需要到老屋采集，记得在那之前完成。短片请在第十四天晚上10点前交付。</p>
  <p class="brief-signoff">接下来的十四天，由你完成。</p></div>
  </section>
  </div></div>
  <div class="brief-bottom"><button id="previousBriefPage" type="button" hidden>← 上一页</button><button id="acceptCommission" type="button">下一页：拍摄材料与方式 →</button></div>
 </article>
</dialog>`;
  const dialog = template.content.firstElementChild;
  const stack = dialog.querySelector('.gameplay-page-stack');
  const pages = [...stack.querySelectorAll('.brief-page')];
  const previous = dialog.querySelector('#previousBriefPage');
  const next = dialog.querySelector('#acceptCommission');
  const close = dialog.querySelector('#closeBrief');
  let currentPage = 0;

  if (review) {
   dialog.classList.add('is-review');
   close.textContent = '关闭 ×';
   close.setAttribute('aria-label', '关闭委托简报');
  }

  function showPage(index, focusHeading = true) {
   currentPage = index;
   pages.forEach((page, position) => {
    page.classList.toggle('is-current', position === index);
    page.inert = position !== index;
   });
   next.textContent = [
    '下一页：拍摄材料与方式 →',
    review ? '关闭简报' : '下一页：玩法介绍 →',
    '继续 →'
   ][index];
   if (!review) window.GameplayIntro?.setPage(stack, index === 2, next);
   const title = dialog.querySelector('#' + ['briefTitle', 'briefProcessTitle', 'gameplayPageTitle'][index]);
   dialog.setAttribute('aria-labelledby', title.id);
   previous.hidden = index === 0;
   dialog.scrollTop = 0;
   if (focusHeading && index !== 2) title.focus({ preventScroll: true });
  }

  previous.onclick = () => {
   if (currentPage === 0) return;
   showPage(currentPage - 1);
   onTurn?.();
  };
  next.onclick = () => {
   if (next.disabled) return;
   if (review && currentPage === 1) { dialog.close(); return; }
   if (currentPage === 2 || (currentPage === 1 && !window.GameplayIntro)) { onAccept?.(); return; }
   showPage(currentPage + 1);
   onTurn?.();
  };
  close.onclick = () => dialog.close();
  dialog.addEventListener('close', () => {
   showPage(0, false);
   onClose?.();
  });
  document.body.append(dialog);
  return dialog;
 }

 window.CommissionBrief = { create: createBrief };

 const opener = document.querySelector('[data-commission-review]');
 if (opener) {
  const review = createBrief({ review: true, onClose: () => opener.focus({ preventScroll: true }) });
  opener.onclick = () => {
   review.showModal();
   review.querySelector('#briefTitle').focus({ preventScroll: true });
  };
 }
})();
