# dsh-plugin-work-calculator

面向报价、报表、运营、开发和个人工作的 DeepSeek Harness 确定性计算插件。

## 工具

- `calculate_expression`：安全解析数学表达式，不使用 `eval`。
- `percentage_calculate`：比例、增减百分比和百分比变化。
- `unit_convert`：长度、质量、温度、数据容量和时长换算。
- `finance_calculate`：单利、复利终值和等额本息付款。

表达式只允许数字、运算符、`pi`、`e` 和文档列出的数学函数，不能执行 JavaScript。
财务计算使用 IEEE 754 数值，适合估算和核对，不替代银行账务的小数规则或专业财务建议。

## 安装

```bash
dsh plugin --profile web add dsh-plugin-work-calculator
```

本地安装：

```bash
dsh plugin --profile web add ./packages/work-calculator
```
