// 结局页只改变阅读方式；分析、最终稿与修改记录仍读取本次实际路径。
function finalDialogueEscape(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
function finalDialogueSentences(text) {
  return String(text || '').match(/[^。！？]+(?:[。！？]+[”’」』）】》]*)?/g)?.map(part => part.trim()).filter(Boolean) || [];
}
function finalOverviewMessages(text) {
  const sentences = finalDialogueSentences(text);
  if (sentences.length <= 2) return sentences;
  const halfway = sentences.join('').length / 2;
  let prefixLength = 0;
  let split = 1;
  let closest = Infinity;
  for (let i = 0; i < sentences.length - 1; i++) {
    prefixLength += sentences[i].length;
    const distance = Math.abs(prefixLength - halfway);
    if (distance < closest) {
      closest = distance;
      split = i + 1;
    }
  }
  return [sentences.slice(0, split).join(''), sentences.slice(split).join('')];
}
function finalDialogueHighlight(text) {
  // Highlight the tool and concrete personal actions, not every generic noun.
  const actions=['筛选与调整确定切入点和整体框架','亲自选定保留的句子','采用了水瓶那句的改写','保留了水瓶那句原文','核对来源','独立完成结尾','结尾内容由你决定','从现场材料中确定','回到原文与原始材料','对照录音与采访笔记','依据原始记录核对并修正','重新翻看已经带回书房的走访记录','从时间、动作和声音的碎片中寻找结构','通读文稿','听取朋友的阅读感受','自行修改了文字','保留了这版文字','自己完成筛选、核对和修改','筛选、核对和修改','先确定具体内容','自己完成判断','自行判断','现场记录中选出希望留下的画面','已核实的现场材料','确认了最终稿','从人物动作、声音和环境细节中整理写作方向','筛选细节、完成人物段落','围绕选定的核心画面完成结尾','找到一个能够继续推进的方向','具体的声音、动作和采访来源','从收集的一手材料中找到依据','采访笔记和原始记录','提供几种可以比较的思路','已经掌握内容之后使用','帮助扩展可能性','录音、笔记与现场观察','文字和亲历材料之间的连接','整理、核对与修改','根据眼前的任务安排不同的处理方式','重新回到现场材料','工具能否解决当前问题','检查段落之间的衔接'];
  let actionCount=0,tool=false;
  return finalDialogueEscape(text).replace(new RegExp([...actions.sort((a,b)=>b.length-a.length),'AI'].join('|'),'g'),word=>{if(word==='AI'){if(tool)return word;tool=true;return `<em>${word}</em>`;}return actionCount++<2?`<em>${word}</em>`:word;});
}
function finalCompactReview(){
  const review = state.reviewWorkspace;
  if (state.selections[4] === 'A') {
    if (!review || !Object.keys(review.decisions).length) return '最后检查时，你参考AI的改写建议，亲自选定保留的句子。';
    const waterChanged = nodeFourEnding().parts[2] !== storyEnding().parts[2];
    const allKept = Object.values(review.decisions).every(decision => decision === 'ignored');
    if (waterChanged) return '最后检查时，你对照AI的建议和原句，采用了水瓶那句的改写。';
    if (allKept) return '最后检查时，你对照AI的建议和原句，保留了这版文字。';
    return '最后检查时，你参考AI的改写建议，亲自选定保留的句子。';
  }
  if (!review?.friendSent) return '最后检查时，你通读文稿，确认了最终稿。';
  return `最后检查时，你通读文稿，听取朋友的阅读感受，最终${Object.keys(review.edits).length ? '自行修改了文字' : '保留了这版文字'}。`;
}
function finalDialogueContent() {
  const analysis = STORY_CONTENT.finalAnalysis;
  const labels = ['文章结构', '人物细节', '结尾选择', '最后检查'];
  const key = state.finalTab === 'trace' ? `trace-${state.finalNode}` : state.finalTab === 'tips' ? TextEndingAdvice.version : state.finalTab;
  let title, kicker, messages;
  if (state.finalTab === 'trace') {
    title = labels[state.finalNode];
    kicker = `${['第一天', '第二天', '第四天', '第五天'][state.finalNode]} · 选择轨迹`;
    // 分工速览只在右侧显示；本处只解释当时的选择，实际修改另设唯一入口。
    const choice = state.finalNode === 3 ? analysis.trace[`4${state.selections[4]}`].text : selectedTraceItems()[state.finalNode].text;
    messages = finalDialogueSentences(choice);
    if (state.finalNode === 3) messages.push(...finalDialogueSentences(analysis.review[state.selections[4]]));
  } else if (state.finalTab === 'tips') {
    title = '下一次，也可以这样尝试。';
    kicker = '写作建议';
    messages = selectedTips();
  } else {
    title = '一起读读，最后留下的文字';
    kicker = '创作回望';
    const core = analysis.core[analysis.coreRoute[pathThrough(3)]];
    // 最后检查的解读归入其节点，不在概览和节点中重复播放。
    messages = finalOverviewMessages(core);
  }
  return { key, title, kicker, messages: messages.filter(Boolean) };
}
function finalDialogueVisible(content) {
  const stored = state.finalDialogueSteps?.[content.key];
  return Math.min(content.messages.length, Math.max(1, Number.isFinite(stored) ? stored : 1));
}
function renderFinalReading(focusNode = null) {
  if(state.finalTab==='trace'){
    const analysis=STORY_CONTENT.finalAnalysis,labels=['文章结构','人物细节','结尾选择','最后检查'],days=['第一天','第二天','第四天','第五天'];
    return `<article class="final-reading-copy final-trace-all${focusNode!==null?' is-focus-mode':''}"><header><h2>这五天，你怎样作出选择</h2></header><section class="final-trace-bubbles" aria-label="四个节点的选择分析">${labels.map((label,i)=>{const text=i===3?finalCompactReview():selectedTraceItems()[i].text;return `<article class="final-dialogue-bubble${focusNode===i?' is-node-selected':''}" style="--trace-delay:${i*650}ms;--bubble-width:${Math.min(96,58+text.length*.35)}%" id="final-trace-${i}"><h3>${label}</h3><p>${finalDialogueHighlight(text)}</p></article>`;}).join('')}</section></article>`;
  }
  const content = finalDialogueContent();
  const overview = state.finalTab === 'overview';
  const visible = overview ? content.messages.length : finalDialogueVisible(content);
  const ending = nodeFourEnding();
  const excerpt = finalDialogueSentences(ending.text);
  const last = excerpt.length - 1;
  const active = visible === 1 ? 0 : last;
  const source = state.selections[1] === 'A' ? 'outline' : 'field';
  const image = `assets/images/ui/final-review/notebook-${source}-source.png`;
  const showExcerpt = state.finalTab === 'overview' || (state.finalTab === 'trace' && state.finalNode === 2);
  const showMaterial = state.finalTab !== 'tips';
  return `<article class="final-reading-copy final-dialogue-copy" data-dialogue-key="${content.key}">
    <div class="final-dialogue-reference${showMaterial ? ' has-material' : ''}">
      <div class="final-dialogue-main">
        <header class="final-dialogue-heading"><h2>${finalDialogueEscape(content.title)}</h2></header>
        ${showExcerpt ? `<blockquote class="final-dialogue-excerpt" aria-label="本次最终稿的结尾片段">${excerpt.map((sentence, i) => `<p class="${i === last ? 'excerpt-focus' : 'excerpt-context'}"><span data-excerpt-index="${i}" class="${i === active ? 'is-current-excerpt' : ''}">${finalDialogueEscape(sentence)}</span></p>`).join('')}</blockquote>` : ''}
        <div class="final-dialogue-body">
          <section class="final-dialogue-messages${overview ? ' is-overview' : ''}" aria-label="吉祥物的写作回望" aria-live="polite" aria-relevant="additions text">${content.messages.map((message, i) => `<article class="final-dialogue-bubble${!overview && i === visible - 1 ? ' is-latest' : ''}" data-dialogue-index="${i}" ${overview ? `style="--overview-delay:${i * 650}ms"` : i >= visible ? 'hidden' : ''}><p>${finalDialogueHighlight(message)}</p></article>`).join('')}</section>
        </div>
        ${overview ? '' : `<div class="final-dialogue-controls"><button type="button" data-action="final-dialogue-next" ${visible >= content.messages.length ? 'disabled' : ''}><span>${visible < content.messages.length ? '点击继续，听它接着说' : '这一段回望已读完'}</span><span aria-hidden="true">⌄</span></button></div>`}
      </div>
      ${showMaterial ? `<aside class="final-dialogue-material"><button class="final-material-thumbnail" type="button" data-action="final-dialogue-open-material" aria-haspopup="dialog"><span class="final-material-label">对照现场笔记</span><img src="${image}" alt="" loading="lazy"><span class="final-material-hint">点击放大 <span aria-hidden="true">↗</span></span></button></aside>` : ''}
    </div>
    <dialog class="final-material-dialog" aria-labelledby="final-material-title"><header><h2 id="final-material-title">对照现场笔记</h2><button type="button" data-action="final-dialogue-close-material" aria-label="关闭笔记本原页">关闭 ×</button></header><img src="${image}" alt="网页笔记本原页，保留原有文字、圈画与材料位置"><p>截取自故事网页中的笔记本页面。</p></dialog>
  </article>`;
}
function handleFinalDialogueAction(action) {
  if (state.view !== 'text' || state.storyStep !== 'final') return;
  const records = document.querySelector('.final-choice-record-dialog');
  if (action === 'final-dialogue-open-records') { if (records && !records.open) records.showModal(); return; }
  if (action === 'final-dialogue-close-records') { records?.close(); return; }
  const reader = document.querySelector('.final-reading-scroll');
  const dialog = reader?.querySelector('.final-material-dialog');
  if (action === 'final-dialogue-open-material') { if (dialog && !dialog.open) dialog.showModal(); return; }
  if (action === 'final-dialogue-close-material') { dialog?.close(); return; }
  if (action !== 'final-dialogue-next' || !reader || state.finalTab === 'overview') return;
  const content = finalDialogueContent();
  const count = finalDialogueVisible(content);
  if (count >= content.messages.length) return;
  state.finalDialogueSteps ||= {};
  state.finalDialogueSteps[content.key] = count + 1;
  const bubble = reader.querySelector(`[data-dialogue-index="${count}"]`);
  reader.querySelectorAll('.final-dialogue-bubble').forEach(item => item.classList.remove('is-latest'));
  if (bubble) { bubble.hidden = false; bubble.classList.add('is-latest'); }
  const excerpt = [...reader.querySelectorAll('[data-excerpt-index]')];
  excerpt.forEach((part, i) => part.classList.toggle('is-current-excerpt', i === excerpt.length - 1));
  const button = reader.querySelector('[data-action="final-dialogue-next"]');
  if (button && count + 1 === content.messages.length) {
    button.disabled = true;
    button.firstElementChild.textContent = '这一段回望已读完';
  }
  // 只滚动中央纸张，页面与吉祥物保持原位。
  if (bubble) {
    const bounds = reader.getBoundingClientRect();
    const bottom = bubble.getBoundingClientRect().bottom;
    if (bottom > bounds.bottom - 55) reader.scrollTo({ top: reader.scrollTop + bottom - bounds.bottom + 75, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
}
document.getElementById('app').addEventListener('click', event => {
  if (event.target.closest('button, a, summary, details, dialog')) return;
  if (event.target.closest('.final-dialogue-body')) handleFinalDialogueAction('final-dialogue-next');
});
