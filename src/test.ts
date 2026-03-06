import { cleanContext } from './utils/privacyCleaner';

// 基本测试以验证隐私清理器的工作
console.log('测试隐私清理器...');

// 包含各种敏感信息的示例内容
const sampleContent = `
  联系人: john.doe@example.com
  API 密钥: sk-proj-12345678901234567890123456789012
  服务器 IP: 192.168.1.100
  JWT: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
  GitHub 令牌: ghp_abcdefghijklmnopqrstuvwxyz1234567890
  电话: +1-555-123-4567
  AWS 密钥: AKIAIOSFODNN7EXAMPLE
`;

console.log('原始内容:');
console.log(sampleContent);

console.log('\n清理后内容:');
const cleanedContent = cleanContext(sampleContent);
console.log(cleanedContent);

console.log('\n测试完成！');