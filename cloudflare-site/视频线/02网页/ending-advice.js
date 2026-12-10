(() => {
  'use strict';

  const groups = {
    organize: {
      id: 'video-organize-v1',
      title: '让 AI 帮你理清资料和日程',
      messages: [
        '整理资料、安排日程时，可以把时间、预算和重点事项告诉 AI，请它归纳清单或计划，再根据实际情况确认和调整。',
        '把工具利用起来，你的效率也能大大提高。减少重复事务的消耗，也能把更多精力留给真正需要自己思考和参与的事情。'
      ]
    },
    describe: {
      id: 'video-describe-v1',
      title: '先观察，再向 AI 描述需求',
      messages: [
        '向 AI 说明自己的情况、尝试和困难，也可以补充照片、截图或实例，指出希望它重点关注的部分。',
        '把需求告诉 AI 之前，也给自己一点观察和思考的时间。先听听自己的想法，再去看工具会给出怎样的回答。'
      ]
    },
    tryIdea: {
      id: 'video-try-idea-v1',
      title: '从一个小部分开始试做',
      messages: [
        '有想法却不知道怎样开始时，可以请 AI 根据现有条件提供几种具体方案，帮助你看清不同做法。',
        '正式投入之前，先选一个小部分试做，再根据效果调整；涉及尺寸、费用或材料的内容，需要另行核实。',
        '有了工具的帮助，那些曾经觉得难以实现的想法，也可以离你更近一点。'
      ]
    },
    budget: {
      id: 'video-budget-v1',
      title: '先试一镜，再定预算',
      messages: [
        '制作 AI 视频前，可以先明确镜头内容、人物动作和预期效果，选择一个短镜头测试，再决定是否继续制作。',
        '反复生成会消耗时间，也可能产生费用。可以提前设定尝试次数和预算，每次根据具体问题调整要求，减少只靠“抽卡”碰运气。',
        'AI 视频背后，也有反复尝试、筛选和修改的付出。工具让一些想法更容易实现，但一段满意的画面，依然需要创作者花心思去完成。'
      ]
    }
  };

  function resolve(state) {
    const two = state?.nodeTwo;
    const order = two?.orderDecision?.method;
    const balcony = two?.balconySelection?.method;

    if (order === 'delegated' || balcony === 'delegated') return groups.describe;
    if (two?.choice === 'B' && two.personalIdea?.confirmed === true && balcony === 'self') return groups.tryIdea;
    if (state?.route === 'ai' && two?.choice === 'A' && order === 'self' && balcony === 'self') return groups.budget;
    return groups.organize;
  }

  window.VideoEndingAdvice = { resolve };
})();
