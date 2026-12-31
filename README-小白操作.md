# ACC 看板公开分享：小白操作说明

## 你需要准备

- 一个 GitHub 账号
- 本文件夹里的 `ACC运营看板.html`
- 一个从 Amazon ACC 导出的 CSV

这个方案是公开静态网页，不需要登录。看板不会把数据上传给 OpenAI，也不会调用 OpenLight。

## 第一次发布

1. 打开 https://github.com/new 。
2. Repository name 填 `acc-dashboard`。
3. 选择 **Public**，点击 **Create repository**。
4. 在仓库页面点击 **Add file → Upload files**。
5. 上传 `index.html`、`ACC运营看板.html` 和 `acc-data.js`，点击 **Commit changes**。
6. 打开仓库的 **Settings → Pages**。
7. 在 **Build and deployment** 里选择 **Deploy from a branch**。
8. Branch 选择 `main`，文件夹选择 `/ (root)`，点击 **Save**。
9. 等待约 1–3 分钟，回到 Pages 页面，点击 GitHub 显示的公开网址。

以后把这个网址发给别人即可。别人打开后可以查看看板，不需要账号。

## ASIN 信息库

已将 `ASIN信息_普通图片版.xlsx` 中的 950 个去重 ASIN 保存到看板库，其中 945 个带商品缩略图。Sales 中间模块和 Breakdown 的 `ASIN` 标签会显示商品缩略图；Sales 行下方显示对应商品标题的简短版。点击 Breakdown 中的蓝色 ASIN，可查看大图、完整商品标题和当前表现。

## 看板里的 5 个指标卡片

点击顶部的 Clicks、Conversions、Sales、Commission 或 ROAS 卡片，可以切换当前选中的指标。进入 Performance Report 后，Sales trend 会同步显示所选指标的趋势；Daily breakdown 仍保留全部指标。蓝色高亮表示当前选中指标。

## 每天更新

1. 从 Amazon ACC 导出当天或新的日数据 CSV。
2. 把 CSV 放到本文件夹的 `日数据` 文件夹。完整历史导出请替换旧文件；仅新增日期时可以保留多个文件。
3. 双击 `一键更新看板.ps1`。
4. 脚本会合并 `日数据` 中的全部 CSV，保留单个导出中的全部记录；跨文件同一日/活动/Creator/ASIN 组合以文件名排序靠后的文件为准。生成 `ACC运营看板.html` 并同步到 `index.html`。
5. 回到 GitHub 仓库，点击 **Add file → Upload files**。
6. 上传新的 `index.html`、`ACC运营看板.html` 和 `acc-data.js`，点击 **Commit changes**。
7. 等待网页自动更新，刷新公开网址即可。

## 重要说明

当前看板把数据打包在 `acc-data.js`，页面 HTML 负责界面和逻辑，所以每次数据更新后要重新生成并同时上传 `index.html`、`ACC运营看板.html`、`acc-data.js`。浏览器里的“导入日数据”适合本地检查；团队看到的公开网页不会自动读取你电脑里的文件。不要把原始 CSV 上传到公开仓库；`.gitignore` 已经把 CSV 排除。

如果以后希望每天上传 CSV 后自动更新网址，需要再增加 GitHub Actions 或一个数据后台。第一阶段先按上面的 5 步操作，最容易理解，也最容易排查问题。

## 更新前检查

- 日期是否正确
- CSV 是否来自 Amazon ACC 原始导出
- 点击、订单、销售额是否有明显异常
- 页面打开后首页汇总是否与 CSV 合计一致




## 本次数据更新

2026-12-31 追加 AMZ8-US_ACC_2026-12-30.csv 和 AMZ11-US_ACC_2026-12-30.csv。店铺品牌映射为：AMZ5-US/HK5-US = Ecarke，AMZ8-US/HK8-US = Livowalny，AMZ11-US/HK11-US = DIYtoolifz。三家店铺共保留 77,106 条源记录，日期 2025-03-14 至 2026-12-28，店铺 AMZ5-US、AMZ8-US、AMZ11-US，品牌 Ecarke、Livowalny、DIYtoolifz。合计点击 354,677、订单 12,904、销售额 $515,120.80、佣金 $75,552.14。网页更新后使用新打包数据，保留浏览器中的跟进备注。


