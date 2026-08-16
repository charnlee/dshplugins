# dsh-plugin-time-toolkit

为 DeepSeek Harness 提供无第三方运行时依赖的时间与时区工具。

## 工具

- `time_now`：获取指定 IANA 时区的当前时间。
- `time_convert`：把绝对时间转换到目标 IANA 时区。
- `time_difference`：以毫秒、秒、分钟、小时或 24 小时日计算精确时间差。

为避免服务器本地时区造成歧义，`time_convert` 和 `time_difference` 只接受带 `Z` 或数字 UTC
偏移的 ISO 8601 时间。日历月、工作日和夏令时日历运算不属于这个插件的能力范围。

## 安装

```bash
dsh plugin --profile web add dsh-plugin-time-toolkit
```

本地 checkout：

```bash
dsh plugin --profile web add ./packages/time-toolkit
```

插件使用具名 `apply` 和 `inject = ['tools']`，注册项会随 Cordis 插件生命周期自动撤销。
