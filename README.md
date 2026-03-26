# Cookie Tool

一个基于 Chrome Extension Manifest V3 的 Cookie 导入、导出与编辑工具。
支持Header、JSON数组、JSON对象、Netscape四种方式导出导入。

## 功能

- 支持按当前标签页域名读取 Cookie
- 支持导入 Cookie
  - `Cookie Header` 格式（`a=1; b=2`）
  - `JSON 对象` 格式（`{"a":"1","b":"2"}`）
  - `JSON 数组` 格式（数组元素为 Cookie 对象）
  - `Netscape` 格式（制表符分隔）
- 支持导出 Cookie
  - Header
  - JSON 数组
  - JSON 对象
  - Netscape
- 支持在表格中查看、编辑、删除 Cookie

## 项目结构

```text
.
├─ icons/          # 扩展图标资源
│  ├─ icon16.png
│  ├─ icon32.png
│  ├─ icon48.png
│  └─ icon128.png
├─ manifest.json   # 插件配置（MV3）
├─ popup.html      # 弹窗界面
└─ popup.js        # 业务逻辑（导入/导出/编辑）
```

## 安装与运行

1. 打开 Chrome，进入 `chrome://extensions/`
2. 打开右上角「开发者模式」
3. 点击「加载已解压的扩展程序」
4. 选择本项目目录
5. 点击扩展图标，打开 `Cookie Tool`

## 使用说明

1. 打开你想操作 Cookie 的网页
2. 打开插件弹窗
3. 在「导入/导出」页签中：
   - 粘贴 Cookie 文本后点击「注入」
   - 或使用底部按钮导出当前域名 Cookie
4. 在「编辑」页签中：
   - 点击单元格可直接修改
   - 点击删除按钮可移除对应 Cookie

## 导入格式示例

### 1) Header

```text
sessionid=abc123; token=xyz789
```

### 2) JSON 对象

```json
{
  "sessionid": "abc123",
  "token": "xyz789"
}
```

### 3) JSON 数组

```json
[
  {
    "name": "sessionid",
    "value": "abc123",
    "domain": ".example.com",
    "path": "/",
    "secure": true,
    "httpOnly": false
  }
]
```

### 4) Netscape

```text
.example.com	TRUE	/	FALSE	0	sessionid	abc123
```


## 注意事项

- 插件按「当前标签页域名」读取 Cookie，请先切到目标站点再操作。
- 导入失败时会在输入框下方显示错误信息。
- 某些站点 Cookie 受 `Secure`、`HttpOnly`、`SameSite` 等属性约束，可能导致注入后行为与预期不完全一致。
