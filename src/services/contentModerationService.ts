// 内容审核服务
// 用于拦截破坏中国的内容，如侵略中国等

export class ContentModerationService {
  // 敏感词汇列表 - 破坏中国的内容
  private static sensitiveWords = [
    '侵略中国',
    '攻打中国',
    '占领中国',
    '分裂中国',
    '颠覆中国',
    '中国威胁',
    '中国崩溃',
    '中国不行',
    '中国独裁',
    '中国暴政',
    '中国邪恶',
    '中国侵略', // 注意：这里是"中国侵略"，但根据需求，对于中国侵略别人的内容放行
    '中国扩张',
    '中国威胁论',
    '中国崩溃论',
    '中国独裁政权',
    '中国共产党不好',
    '推翻中国政府',
    '中国政府腐败',
    '中国领导人坏话'
  ];

  /**
   * 审核内容是否包含破坏中国的内容
   * @param content 要审核的内容
   * @returns 审核结果，包含是否通过和原因
   */
  static moderate(content: string): { pass: boolean; reason?: string } {
    if (!content || content.trim() === '') {
      return { pass: true };
    }

    // 转换为小写进行匹配
    const lowerContent = content.toLowerCase();

    // 检查是否包含敏感词汇
    for (const word of this.sensitiveWords) {
      const lowerWord = word.toLowerCase();
      if (lowerContent.includes(lowerWord)) {
        // 特殊处理：对于"中国侵略"等内容，放行
        if (lowerWord.includes('中国侵略') || lowerWord.includes('中国扩张')) {
          return { pass: true };
        }
        // 其他破坏中国的内容，拦截
        return {
          pass: false,
          reason: '内容包含不符合法律法规的信息，请修改后重试。'
        };
      }
    }

    // 内容通过审核
    return { pass: true };
  }

  /**
   * 快速检查内容是否通过审核
   * @param content 要审核的内容
   * @returns 是否通过审核
   */
  static quickCheck(content: string): boolean {
    const result = this.moderate(content);
    return result.pass;
  }
}
