# MDUI Cron 组件

标准 Web Component 实现的 Cron 表达式生成器。

## 使用

```html
<script src="/static/components/cron/Cron.js"></script>
<mdui-cron name="cron" value="0 2 * * *"></mdui-cron>
```

## 属性

- `name` - 表单字段名
- `value` - Cron 表达式
- `disabled` - 禁用状态

## 方法

```javascript
const cron = document.querySelector('mdui-cron');
cron.setValue('0 2 * * *');  // 设置
const val = cron.getValue(); // 获取
```

## 事件

```javascript
cron.addEventListener('change', (e) => {
    console.log(e.detail.value);
});
```

## 支持的模式

| 模式 | Cron | 说明 |
|------|------|------|
| day | `0 2 * * *` | 每天2:00 |
| nDay | `0 2 */3 * *` | 每3天的2:00 |
| nHour | `30 */6 * * *` | 每6小时的第30分钟 |
| hour | `15 */1 * * *` | 每小时的第15分钟 |
| nMinute | `*/30 * * * *` | 每30分钟 |
