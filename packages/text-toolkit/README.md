# dsh-plugin-text-toolkit

为 DeepSeek Harness 提供安全、确定性的文本工具，不访问网络和文件系统。

## 工具

- `text_stats`：字符、非空白字符、单词、行和 UTF-8 字节统计。
- `text_transform`：大写、小写、标题、camelCase、snake_case、kebab-case 转换。
- `json_format`：JSON 校验、格式化和递归键排序。

单次输入限制为 200000 个字符，避免模型误传超大文本占用过多内存。

## 安装

```bash
dsh plugin --profile web add dsh-plugin-text-toolkit
```

本地 checkout：

```bash
dsh plugin --profile web add ./packages/text-toolkit
```

插件使用具名 `apply` 和 `inject = ['tools']`，注册项会随 Cordis 插件生命周期自动撤销。
