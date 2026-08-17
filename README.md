# DSH Plugins

面向 DeepSeek Harness 的实用插件工作区。当前包含五组可以独立安装和发布的工具插件：

| 插件 | 工具 | 用途 |
| --- | --- | --- |
| `dsh-plugin-text-toolkit` | `text_stats`、`text_transform`、`json_format` | 文本统计、命名格式转换和 JSON 格式化 |
| `dsh-plugin-time-toolkit` | `time_now`、`time_convert`、`time_difference` | 查询时区时间、转换时间和计算时间差 |
| `dsh-plugin-csv-toolkit` | `csv_inspect`、`csv_to_json`、`json_to_csv` | 检查和转换日常 CSV/表格数据 |
| `dsh-plugin-encoding-toolkit` | `text_hash`、`base64_codec`、`url_codec`、`url_inspect` | 摘要校验、编码解码和 URL 排障 |
| `dsh-plugin-work-calculator` | `calculate_expression`、`percentage_calculate`、`unit_convert`、`finance_calculate` | 安全计算、百分比、单位和财务估算 |

这些插件优先解决 Agent 容易算错或手工处理繁琐的确定性任务。它们默认离线运行，不读取文件、不执行
Shell、不访问网络；调用边界和输入限制写在各包 README 中。

## 本地验证

```bash
pnpm test
pnpm check
```

## 安装到 DeepSeek Harness

在本目录执行：

```bash
dsh plugin --profile web add ./packages/text-toolkit
dsh plugin --profile web add ./packages/time-toolkit
dsh plugin --profile web add ./packages/csv-toolkit
dsh plugin --profile web add ./packages/encoding-toolkit
dsh plugin --profile web add ./packages/work-calculator
dsh --profile web --dump-config
dsh web
```

从 DeepSeek Harness 源码运行时，将 `dsh` 替换为仓库里的 `pnpm dsh`，并传入这里的绝对路径。

每个目录都是完整的 DSH Bundle。其 `package.json` 通过 `dsh.bundle.patch` 指向
`cordis.patch.yml`，由 Profile 安装器负责激活插件。

## 发布

在对应插件目录执行：

```bash
pnpm test
pnpm check
pnpm pack
pnpm publish --access public
```

发布前应补充实际仓库地址，并按拥有的 npm scope 调整包名。
