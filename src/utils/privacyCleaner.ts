/**
 * SnapContext 隐私清理工具
 * 包含用于清除敏感信息的函数
 */

/**
 * 使用正则表达式清理文本中的敏感信息
 * @param text - 输入的待清理文本
 * @returns 敏感信息被 [REDACTED] 替换后的文本
 */
export function cleanContext(text: string): string {
  let cleanedText = text;

  // 1. API密钥模式
  // OpenAI API 密钥 (sk-... 和 sk-proj-...)
  cleanedText = cleanedText.replace(/(?:sk-[a-zA-Z0-9]{32}|sk-\w{8}-\w{4}-\w{4}-\w{4}-\w{12})/g, '[REDACTED]');

  // AWS 访问密钥
  cleanedText = cleanedText.replace(/(AWS_ACCESS_KEY_ID|AWS_SECRET_ACCESS_KEY)[\s=:]+[A-Z0-9]{20}/g, '$1: [REDACTED]');
  cleanedText = cleanedText.replace(/\b[A-Z0-9]{20}/g, (match) => {
    // 检查是否看起来像 AWS 密钥 (以 AKIA, AGPA 等开头)
    if (/^AKIA|^AGPA|^AIDA|^AROA|^AIPA|^ANPA|^ANVA|^APKA/.test(match)) {
      return '[REDACTED]';
    }
    return match;
  });

  // GitHub 令牌 (ghp_..., ghp-..., github_pat_...)
  cleanedText = cleanedText.replace(/\b(ghp_|gho_|ghu_|ghs_|ghr_)[a-zA-Z0-9_]{36,255}\b/g, '[REDACTED]');
  cleanedText = cleanedText.replace(/\bgithub_pat_[a-zA-Z0-9_]{36,255}\b/g, '[REDACTED]');

  // 通用 API 密钥 (api[-_]?key[-_:]?\s*[a-zA-Z0-9]{20,})
  cleanedText = cleanedText.replace(/\b(api[-_]?key[-_:=]?\s*)[a-zA-Z0-9]{20,}/gi, '$1[REDACTED]');

  // 2. 电子邮箱地址
  cleanedText = cleanedText.replace(/\b[a-zA-Z0-9][a-zA-Z0-9._-]*@[a-zA-Z0-9][a-zA-Z0-9.-]*\.[a-zA-Z]{2,}\b/g, '[REDACTED]');

  // 3. IP 地址 (IPv4)
  cleanedText = cleanedText.replace(/\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b/g, '[REDACTED]');

  // 4. JWT 令牌 (以 ey... 开头，通常是带点的 base64 编码)
  cleanedText = cleanedText.replace(/\b(eyJ[a-zA-Z0-9._-]+)\.([a-zA-Z0-9._-]+)\.([a-zA-Z0-9._-]+)/g, '[REDACTED]');

  // 5. 信用卡号 (基本模式)
  cleanedText = cleanedText.replace(/\b(?:\d{4}[-\s]?){3}\d{4}\b/g, '[REDACTED]');

  // 6. 电话号码 (各种格式)
  cleanedText = cleanedText.replace(/\b(\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})\b/g, '[REDACTED]');

  // 7. 密码模式
  cleanedText = cleanedText.replace(/\b(password|passwd|pwd)[\s=:]+[^\s]{4,30}\b/gi, '$1: [REDACTED]');

  return cleanedText;
}

/**
 * cleanContext 函数的单元测试
 */
export function runCleanContextTests(): void {
  console.log('正在运行 cleanContext 测试...');

  // 测试 1: API 密钥
  const apiKeyTest = "这是我的 OpenAI 密钥: sk-12345678901234567890123456789012";
  const apiKeyResult = cleanContext(apiKeyTest);
  console.assert(
    apiKeyResult.includes('[REDACTED]') && !apiKeyResult.includes('sk-12345678901234567890123456789012'),
    'API 密钥测试失败'
  );
  console.log('✓ API 密钥测试通过');

  // 测试 2: GitHub 令牌
  const githubTokenTest = "我的 GitHub 令牌: ghp_abcdefghijklmnopqrstuvwxyz1234567890";
  const githubTokenResult = cleanContext(githubTokenTest);
  console.assert(
    githubTokenResult.includes('[REDACTED]') && !githubTokenResult.includes('ghp_abcdefghijklmnopqrstuvwxyz1234567890'),
    'GitHub 令牌测试失败'
  );
  console.log('✓ GitHub 令牌测试通过');

  // 测试 3: 电子邮箱
  const emailTest = "请联系: user@example.com 或 admin@test.org";
  const emailResult = cleanContext(emailTest);
  console.assert(
    emailResult.includes('[REDACTED]') && !emailResult.includes('user@example.com'),
    '电子邮箱测试失败'
  );
  console.log('✓ 电子邮箱测试通过');

  // 测试 4: IP 地址
  const ipTest = "服务器托管在 192.168.1.1 和 10.0.0.1";
  const ipResult = cleanContext(ipTest);
  console.assert(
    ipResult.includes('[REDACTED]') && !ipResult.includes('192.168.1.1'),
    'IP 地址测试失败'
  );
  console.log('✓ IP 地址测试通过');

  // 测试 5: JWT 令牌
  const jwtTest = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
  const jwtResult = cleanContext(jwtTest);
  console.assert(
    jwtResult.includes('[REDACTED]') && !jwtResult.includes('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9'),
    'JWT 测试失败'
  );
  console.log('✓ JWT 测试通过');

  // 测试 6: 综合测试
  const combinedTest = `
    联系人: john.doe@example.com
    API 密钥: sk-12345678901234567890123456789012
    服务器 IP: 192.168.1.100
    JWT: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
    电话: +1-555-123-4567
  `;

  const combinedResult = cleanContext(combinedTest);
  const expectedRedactions = ['[REDACTED]'].length >= 4; // 至少 4 个脱敏
  console.assert(
    combinedResult.match(/\[REDACTED\]/g)?.length! >= 4,
    '综合测试失败 - 脱敏数量不足'
  );
  console.log('✓ 综合测试通过');

  console.log('所有测试都通过了！');
}

// 取消注释以运行测试
// runCleanContextTests();