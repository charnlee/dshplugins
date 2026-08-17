# dsh-plugin-encoding-toolkit

面向开发、接口联调和数据校验的 DeepSeek Harness 离线工具插件。

## 工具

- `text_hash`：SHA-256、SHA-512、SHA-1 和 MD5 文本摘要。
- `base64_codec`：标准及 URL-safe Base64 编解码，严格验证 UTF-8。
- `url_codec`：URI/URI Component 百分号编解码。
- `url_inspect`：解析 URL 组成和重复查询参数，不发起网络访问、不返回密码。

SHA-1 和 MD5 只适用于兼容性校验，不应作为密码存储、安全签名或完整性攻击防护方案。

## 安装

```bash
dsh plugin --profile web add dsh-plugin-encoding-toolkit
```

本地安装：

```bash
dsh plugin --profile web add ./packages/encoding-toolkit
```
