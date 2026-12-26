# 拓岩机械 · 挖掘机配件样站

直接打开 `index.html` 即可预览，也可以在本站目录运行 `python -m http.server 8716 --bind 127.0.0.1`。搜索和询价单都在浏览器内运行，未设置外部收件人或支付接口。询价单按浏览器、访问地址分别保存。

`catalog.js` 维护分类、品牌和样品。`equipment`、`runningGear`、`serviceFilters` 和 `supplies` 分别保存机件、日立底盘件、保养滤芯和通用规格。兼容机型用空格分隔，不要把发动机或齿座系列列作整机。通用物料不关联品牌或机型，包装仅作询价示例。件号或规格必须唯一，询价单以此为键，多机型共用件在明确选择机型时追加 `|机型`。

## 图片更新

替换 `assets/` 原图后，在站点项目根目录运行 `python excavator-parts/prepare-images.py`（需要 Pillow），将 `previews/` 一起保存。`node site-build/build.js` 将图片预览、样式和交互脚本嵌入发布页，原图只在首图、切换轮播图或查看详情时加载。检查线上体验请使用 `dist/` 内的构建版本。

## 上线前

拓岩机械为暂用店名，页面已设置 noindex。核实商号、联系方式、供货和适配范围后，再接入询价渠道。图片为同类配件和作业场景预览素材，并非逐件实拍，也不表示品牌授权；公开商用前替换为自有或获许可的图片。按整机和旧件铭牌复核数据后再允许索引。

## 样品检索线索

- 小松件号按 HDS [第 7 页](https://www.hdsparts.com/zh/models/page/7/)、[第 8 页](https://www.hdsparts.com/zh/models/page/8/)、[第 9 页](https://www.hdsparts.com/zh/models/page/9/) 整理；[日立 HSP 目录](https://www.hitachicm.com/content/dam/hitachicm/global/en/products/parts-service/selected-parts/docs/hsp_cat_en_mihiraki.pdf) 底盘件只列参考原件号，须核对序列号和销售地区。
- [三一 SY60C](https://www.newmantractor.com/parts/models/sy60c)、[SY80U](https://www.newmantractor.com/parts/models/sy80u)、[SY135C](https://www.newmantractor.com/parts/models/sy135c)、[SY265C](https://www.newmantractor.com/parts/models/sy265c) 经销商目录和滤芯配图；[沃尔沃配件目录](https://marketplace.volvoce.com/) 以 VOE 号检索；卡特滤芯 [131-8822](https://parts.cat.com/en/catcorp/product/131-8822)、[1R-0751](https://parts.cat.com/en/catcorp/product/1R-0751)、[326-1644](https://parts.cat.com/en/catcorp/product/326-1644)。
- 油桶为本站绘制的示意图，不代表真实生产、包装或油品认证。油品和通用件请按设备保养手册、规格及供应商技术资料复核。
- Caterpillar [395 作业场景](https://www.cat.com/en_US/products/new/equipment/excavators/large-excavators/126440.html)、[374](https://www.cat.com/en_US/products/new/equipment/excavators/large-excavators/127100.html)、[C7.1](https://www.cat.com/en_US/products/new/power-systems/industrial/industrial-diesel-engines/18392152.html)、[滤芯](https://www.cat.com/en_US/products/new/parts/filters.html)。
- Cat 零件目录：[支重轮](https://parts.cat.com/en/catcorp/product/507-7552)、[斗齿](https://parts.cat.com/en/catcorp/product/1U-3352)、[驱动齿圈](https://parts.cat.com/en/catcorp/product/8E-9805)、[发电机](https://parts.cat.com/en/catcorp/product/212-8561)、[起动机](https://parts.cat.com/en/catcorp/product/354-5671)、[喷油器](https://parts.cat.com/en/catcorp/product/326-4700)。
- 小松 [PC200-8 件号参考](https://www.hdsparts.com/zh/models/page/7/#pc200-8)、[液压泵](https://www.mifan-machinery.com/Products/791.html)；[沃尔沃滤芯对照](https://www.tiger-machinery.com/volvo-excavator-filter-parts/)、[三一密封包](https://hidrokit.com/en/sany/5468-60107382.html)。
- 同类产品配图：[Fab Heavy Parts](https://www.fabheavyparts.com/)、[Fortis HD](https://www.fortishd.com/)、[Excavator Parts Direct](https://excavatorpartsdirect.com/products/cat-j-series-j350-ground-engaging-tool-1)。
