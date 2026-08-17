# dsh-plugin-csv-toolkit

面向日常表格数据处理的 DeepSeek Harness 插件，不访问文件系统或网络。

## 工具

- `csv_inspect`：检查表头、数据行数、列数和异常行。
- `csv_to_json`：将 CSV 转成 JSON 对象数组。
- `json_to_csv`：将 JSON 对象数组转成正确转义的 CSV。

解析器支持逗号、分号、Tab 和竖线分隔，支持双引号转义和字段内换行。单次处理限制为
1000000 个字符、10000 行和 200 列，适合交互式数据整理，不替代大数据 ETL。

## 安装

```bash
dsh plugin --profile web add dsh-plugin-csv-toolkit
```

本地安装：

```bash
dsh plugin --profile web add ./packages/csv-toolkit
```
