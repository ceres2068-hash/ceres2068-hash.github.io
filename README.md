# Runyang Gu｜个人主页维护手册

## 私有预览

1. 在本页下方的速查表进入相应目录，在线编辑后点 **Commit changes**，保存到 `main`。新增报告要在 [presentations](content/research/presentations/) 中建文件，**不要直接改模板**。
2. 打开 [我的 Codespaces](https://github.com/codespaces)，点此仓库已有的预览环境。首次使用或环境过期后，回到仓库点 **Code → Codespaces → +**，选择 `main` 与双核机型。无需输入命令。
3. 等待浏览器打开预览。如果没自动打开，在编辑器的底部点 **PORTS（端口）**，找到 **4321 / Website preview**，确认 **Visibility** 是 **Private**，点击地球图标 **Open in Browser**。若面板未显示，打开左上角菜单中的 **View → Terminal** 即可看到下方的 **PORTS** 选项卡。不要把端口切换为 Public。
4. 在 GitHub 网页端提交新内容后，刷新预览页即可。每次普通刷新都会检查 `main` 是否有新提交，发现变化后重新构建。首次安装依赖和生成大量图片需要多等一会儿。只读取 GitHub 上保存的版本，不会提交或覆盖编辑器里的文件。
5. 看完后到 [我的 Codespaces](https://github.com/codespaces)，点当前环境右边的 **… → Stop codespace**。仅关闭浏览器标签不一定会停止计时。停止后仍占用存储额度。请留意账号的免费额度，避免开启付费超额使用。环境已停止时，先重新打开同一个 Codespace 再访问预览。

预览只在该环境运行期间可用。构建报错时请按提示修正相应文件，提交后刷新。请勿把预览地址作为正式网站地址分享。

## 日常操作速查

下表中的路径从 GitHub 仓库的 **Code** 首页开始。**私有编辑阶段**，直接进入下表的目录，点铅笔编辑或用 **Add file** 增加文件，最后点 **Commit changes** 保存。网站不会发布。Actions 显示 Skipped 属于正常现象。公开并启用 Pages 后，再到 **Actions** 查看发布结果。

| 想做什么 | 打开哪里 | 操作 |
|---|---|---|
| 改简介 | [content/about.md](content/about.md) | 铅笔 **Edit** |
| 改姓名、邮箱、搜索摘要、学术链接 | [content/site.yaml](content/site.yaml) | **Edit**，修改引号内的值 |
| 更换肖像 | [public/images/portrait/](public/images/portrait/) | **Add file → Upload files**，同名替换 `portrait.jpg` 或 `portrait.webp` |
| 更换 CV | [public/documents/](public/documents/) | 上传 `cv.pdf` |
| 改研究兴趣 | [content/research/interests.md](content/research/interests.md) | **Edit**，写入英文段落 |
| 新增工作论文 | [working-papers/](content/research/working-papers/) | 复制 [working-paper.md](templates/working-paper.md) |
| 新增在研项目 | [works-in-progress/](content/research/works-in-progress/) | 复制 [work-in-progress.md](templates/work-in-progress.md) |
| 新增报告或评议 | [presentations/](content/research/presentations/) | 复制 [单场](templates/presentation.md) 或 [同题多场](templates/presentation-multiple.md) |
| 新增发表 | [publications/](content/publications/) | 复制 [期刊](templates/journal-article.md)、[章节](templates/book-chapter.md) 或 [翻译](templates/translation.md) |
| 更新材料 | [public/documents/](public/documents/) | 进入相应子目录，上传同名 PDF |
| 增删或排序照片 | [public/images/photography/](public/images/photography/) | 上传、删除或修改文件名前的编号 |
| 添加图注 | [content/photography/metadata.yaml](content/photography/metadata.yaml) | 按完整文件名填写 |
| 查看发布结果 | 仓库顶部 **Actions → Build and deploy** | 点最新记录，检查 **build** 和 **deploy** |
| 找回误删内容 | 仓库 **Code → Commits** | 进入删除前的版本，下载或复制 |

**如果已有私有仓库，日常编辑直接从第二节开始。** 私有阶段提交的文件将来可能随仓库一起公开，包括被替换或删除过的历史版本。请从第一天起就只提交将来愿意公开的材料。

## 一、首次上线，只做一次

### 1. 先确定公开范围

**公开仓库中的所有文件都可能被任何人看到，即使网页上根本没有下载链接。** 删除、覆盖或改名后，历史提交、下载副本和搜索缓存中仍可能保留旧版本。请只上传愿意长期公开的 CV、稿件、讲义、幻灯片和摄影作品。未报告的会议、空白模板里的备注同样适用。

上传前检查 PDF 是否带有住址、身份证号、私人电话、批注和未公开的合作者意见。照片请先检查定位、人物授权和拍摄信息。展示图经过转换，仓库里的原始上传文件仍可被下载。不要提交密码、令牌、私钥、原始扫描文件或整份私人资料夹。

### 2. 将来决定公开时

现在可以一直保持私有。只有准备好公开源码、所有文件及其历史后，再做以下操作。

1. 检查 **Code**、**Commits** 和历史版本。若曾提交过不适合公开的材料，请保留私有仓库，改用只包含公开文件的新仓库发布。
2. 打开仓库 **Settings → General → Danger Zone → Change repository visibility**，选择 **Change to public**，按提示确认。仓库立即公开，此时即使 Pages 尚未开启，文件也已公开。
3. 进入 **Settings → Pages → Build and deployment**，将 **Source** 设为 **GitHub Actions**。
4. 点 **Actions → Build and deploy → Run workflow**，选择 `main` 后再点绿色的 **Run workflow**。待 **build** 和 **deploy** 都为绿色后，从 **Settings → Pages → Visit site** 进入网站。之后提交到 `main` 会自动构建和发布。

## 二、日常只用三个位置

- `content/` 放英文正文、学术记录、全站设置和图注。
- `public/images/` 放肖像与摄影展示文件。
- `public/documents/` 放愿意公开的 PDF。

`templates/` 仅用来复制，里面的文件不会成为正式条目。`src/` 控制页面和样式，`scripts/` 处理内容、图片和测试，`.github/` 负责发布。日常请保留这些目录以及 `astro.config.mjs`、`package.json`、`package-lock.json` 原样。

### 三种常用操作

**编辑已有文字**。打开 **Code**，依次点击路径里的文件夹和文件名。点右上角铅笔 **Edit this file**，修改正文，点 **Commit changes…**。在弹窗内写简短说明，例如 `Update biography`，选 **Commit directly to the main branch**，再点 **Commit changes**。下文简称“提交”。

**用模板新增条目**。打开 `templates/` 里的模板。GitHub 常先显示排版后的预览，务必点 **Code** 或 **Raw** 查看原文，点 **Copy raw file** 或全选复制，包含开头和结尾的两行 `---`。回到目标目录，点 **Add file → Create new file**，在文件名框输入新的英文文件名，例如 `paper-01.md`，粘贴模板，填完后提交。不同条目使用不同的文件名。不要修改模板来发布文章。

**上传或替换文件**。进入目标文件夹，点 **Add file → Upload files → choose your files**，或直接拖入文件。检查目录、大小写和扩展名，再提交。同一目录下同名上传会替换旧版本。确认电脑没有自动加上 `(1)` 或第二个扩展名。每次提交都会保存新版本。只有仓库公开并启用 Pages 后，修改才会发布到网站。

### Markdown 与开头的字段

`.md` 是纯文本。每段之间空一行。`*italics*` 显示斜体，`**bold**` 显示粗体，`[Research](/research/)` 是站内链接，外部链接写完整的 `https://` 地址。简介与研究兴趣直接写正文，无需字段。

论文和报告上方由两行 `---` 包围的部分叫 frontmatter，用 YAML 记录字段。下面是仅说明语法的工作论文示意，复制使用前替换标题和正文。

```yaml
---
title: "Replace with the actual title"
coauthors: []
date: "2026-12"
status: "Working draft"
order: 1
onRequest: false
---

Replace this paragraph with the abstract.
```

字段名使用模板里的英文拼法，后面用半角冒号和一个空格。文字和日期推荐用英文直双引号，避免中文弯引号。标题中有双引号时，可将外层改成英文单引号。相同字段只出现一次。空文本用 `""`，没有合作者用 `[]`，多人写 `["Name One", "Name Two"]`。布尔值 `true` 和 `false` 不加引号。缩进用空格，不用 Tab。日期可写 `"2026"`、`"2026-12"` 或 `"2026-12-10"`，月份和日期补足两位。没有把握的日子可以只写月份。

## 三、更新 About

1. 点 **Code → content → about.md → Edit**，把原句换成自己的英文简介。段落间空一行，提交即可。桌面端有肖像时左图右文，移动端先显示照片，再显示简介。
2. 点 **Code → public → images → portrait → Add file → Upload files**，上传 `portrait.webp` 或 `portrait.jpg`，点 **Commit changes**。替换时使用相同文件名。只保留一种格式，切换格式时先删除旧文件。删除肖像可恢复纯文字首页。横图和方图在宽屏上与导航栏等宽，在平板上随左栏缩放，在手机上最多宽 400 像素。竖图的高度约为正文高度的一半，含段落间距，不计 CV 和联系方式。照片保持原比例，可用栏宽不足时会自动缩小。
3. 点 **Code → content → site.yaml → Edit**。将 `email: ""` 中的空字符串替换为你的完整邮箱地址。`philpeople`、`orcid` 填个人主页完整网址，留空则隐藏。`name` 统一控制姓名，`description` 及三个以 `Description` 结尾的字段控制页面摘要。提交后检查邮箱链接是否打开邮件程序。
4. 将公开版 CV 保存为 `cv.pdf`，点 **Code → public → documents → Add file → Upload files** 上传，提交。主页上的 **Curriculum Vitae (PDF)** 尝试新标签打开，**Download** 可直接保存。实际打开方式也受访客浏览器的 PDF 偏好影响。以后同名替换，路径始终为 `/documents/cv.pdf`。没有文件时两个链接都隐藏。

## 四、维护研究和会议记录

**Research Interests**。打开 **content → research → interests.md → Edit**，删除说明注释，写一至三段英文，提交。清空正文可隐藏该节。

**Working Papers**。复制 `templates/working-paper.md`，进入 **content → research → working-papers → Add file → Create new file**，命名如 `paper-01.md`。只保留 `title` 也可构建。`coauthors` 填合作者，`status` 填稿件状态，`date` 填最后修改日期，`order` 越小越靠前，相同则按文件名排序。第二行分隔线下方的正文会成为可展开的 **Abstract**，留空就没有该控件。用 `note` 写引用限制。需要两行说明时可写成下面这样。

```yaml
note: |-
  Comments are welcome.
  Please contact me before citing.
```

`manuscript` 和 `handout` 只填文件名。`externalUrl` 填一个完整网址。没有公开稿件、希望访客来信索取时，将 `onRequest` 改为 `true`，并确认首页有邮箱。上传了有效稿件后会自动隐藏索取提示。提交后打开 Research 检查摘要和链接。

**Works in Progress**。复制 `templates/work-in-progress.md`，进入 **content → research → works-in-progress → Add file → Create new file**。填 `title`，可在 `description` 写一两句始终可见的简介，较长摘要写在分隔线后。合作者和材料字段的用法同上。项目转为工作论文时，可先复制到新目录，检查后删除旧记录，避免重复。

**Presentations**。复制 `templates/presentation.md`，进入 **content → research → presentations → Add file → Create new file**，例如命名 `2026-12-talk.md`。填报告题目 `title`、会议名 `conference` 和日期 `date`。用 `host` 写主办机构，`location` 写地点，`type` 可写 `Invited talk`、`Workshop presentation` 或 `Commentary`。`website` 填会议网址，`slides` 和 `handout` 填文件名。

仅在确实完成报告或评议后把 `presented: false` 改为 `presented: true` 再提交。已接收但没报告的项目保持 `false`，旁听不建条目。网站按年份和日期从新到旧显示。若会议尚未公开，请保留在自己电脑上。

同题多场可分别建文件，或复制 `templates/presentation-multiple.md`。后者只写一次标题，每个 `- conference` 开始一场，整组复制可继续添加。每场分别填日期和 `presented`。同一年中相邻的同组场次共用标题。跨年或中间插入其他报告时会重显标题，保持日期顺序。

## 五、发表、译作与 PDF

只录入正式发表或确认录用的成果。进入 **templates** 复制相应模板，然后点 **content → publications → Add file → Create new file**。每项一个 `.md` 文件。

| 成果 | 复制模板 | `category` 的准确值 |
|---|---|---|
| 论文 | `journal-article.md` | `Journal Articles` |
| 章节 | `book-chapter.md` | `Book Chapters` |
| 专著 | `book-chapter.md` | `Books` |
| 翻译 | `translation.md` | `Translations` |
| 书评 | `journal-article.md` | `Reviews` |
| 其他 | `journal-article.md` | `Other Publications` |

填写 `title`、`category` 和 `status`。状态只能选 `Published`、`Forthcoming` 或 `Accepted`。模板默认已发表，录用稿需要改状态。未知年份留空，未定年的录用和待刊项目排在有年份的记录前。按 `year` 倒序，同年可用 `date` 细分。二者年份必须一致。

`authors` 填作者列表，`journal` 填期刊或文集，`publisher` 填出版社。按已知信息填写 `volume`、`issue`、`pages`。`doi` 可写 DOI 本身或完整 DOI 链接，`externalUrl` 可写出版页面，`pdf` 填可公开版本文件名。翻译可用中文标题，另填 `originalAuthor`、`originalTitle`、`translators`。摘要放在末尾分隔线后。提交后进入 Publications 核对。未使用的类别会自动隐藏。

### 上传附件与保持网址固定

| 文件 | 从 **Code → public → documents** 继续进入 | 内容字段与示例 |
|---|---|---|
| 工作论文 | `manuscripts/` | `manuscript: "draft.pdf"` |
| 讲义 | `handouts/` | `handout: "talk.pdf"` |
| 幻灯片 | `slides/` | `slides: "slides.pdf"` |
| 发表成果 | `publications/` | `pdf: "article.pdf"` |

1. 进入表中的目录，点 **Add file → Upload files**，选文件后提交。幻灯片请先导出为 PDF。
2. 打开对应条目的 `.md` 文件，点 **Edit**，在字段里只填文件名，不加目录名。提交。没有文件的选填链接会自动隐藏，构建日志会指出缺失的文件。
3. 修订稿仍用原文件名上传同一目录，不必修改条目。个人主页域名下 `draft.pdf` 的地址保持为 `/documents/manuscripts/draft.pdf`。如打开的还是旧版，请等待部署完成并强制刷新，Mac 用 **Command + Shift + R**，Windows 用 **Ctrl + Shift + R**。
4. 停止提供附件时，清空字段并提交，再删除不再使用的源文件。站点只复制实际引用的文档，公开仓库仍会暴露留存的文件和历史版本。

## 六、摄影作品集

**上传**。在 Lightroom 等软件导出适合公开的图片，建议长边约 2000–3000 像素的 sRGB JPEG 或 WebP。也支持 JPG、PNG、AVIF 和大小写不同的扩展名。不要上传 TIFF、3F、RAW 或底片扫描母版。进入 **Code → public → images → photography → Add file → Upload files**，选择一张或多张图片，提交。只读取这一层的文件，不需要同时编辑清单。

**顺序**。推荐 `010.jpg`、`020.jpg`、`030.jpg`，中间加一张可取 `015.jpg`。`1.jpg`、`2.jpg`、`10.jpg` 也会按数字排列。桌面端按顺序优先填较短的一列，等高时先左后右。手机单列，大图按相同顺序浏览。若要改名，先下载原图，电脑上重命名后在原目录上传新文件，确认无误后删旧文件。整个过程无需修改代码。已填图注的照片若改名，图注的键也要改成新文件名才会继续显示。

**替换或删除**。同名上传会重新生成展示图，改变缓存地址，原始上传文件不会被图片处理程序改写。删除时打开具体照片，点右上角 **… → Delete file**，再提交。关闭大图用 **Close** 或 Esc，上一张和下一张可点文字、按左右方向键，或在触屏上左右滑动。

**可选图注**。点 **content → photography → metadata.yaml → Edit**，在原注释下方加入类似下面的内容。示例字段可删减。文件名须与上传的名字、大小写、扩展名完全一致。第二张照片的文件名也要顶格。

```yaml
"010.jpg":
  title: "Example title"
  location: "Example location"
  year: "2026"
  description: "Replace with a short caption."
  alt: "Describe what is visible in the photograph."
"020.jpg":
  alt: "A second visual description."
```

只填 `alt` 就只向读屏软件提供描述。其余字段显示在照片下方。没有元数据时按序号提供通用替代文字，建议为重要作品单独补写画面描述。孤立的旧图注不会生成照片。网站构建时生成不同宽度的 WebP 和用于大图浏览的高质量版本，长边上限约 3000 像素，不放大原图。

**容量**。GitHub 网页上传单个文件最多 25 MiB，每次最多 100 个文件。Pages 发布内容上限 1 GB，源仓库建议不超过 1 GB，每月带宽软限制 100 GB。展示图的多个尺寸也占用站点容量。建议小批量上传，定期查看构建日志末尾的 MB 数值，接近上限时先精简图片。免费服务规则可能变化，参考 [Pages 使用限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) 和 [网页上传说明](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)。

## 七、排错、删除、恢复和备份

### 检查部署

打开 **Actions → Build and deploy**，点击与刚才提交说明对应的记录。黄色表示等待或运行中，绿色表示通过，红色表示失败。点 **build** 再展开红叉步骤，搜索 `Error:` 或 `content/`。先构建、检查内部文件和浏览器交互，全部通过才会执行 **deploy**。构建失败时上一次成功部署的页面会继续保留。不要反复提交相同文件来重试语法错误。

| 现象 | 处理 |
|---|---|
| `[YAML]` 或 `frontmatter` | 打开报错路径，检查两行 `---`、半角引号、重复字段和缩进。提示的行号从字段区开始算 |
| `[date]`、`[year]` 或 `[order]` | 用有效日期或四位年份。排序值用数字 |
| `[category]` 或 `[status]` | 从上面的分类表或录用状态中原样复制，注意大小写 |
| `[manuscript]`、`[slides]` 等 | 核对 PDF 文件名、目录和大小写。选填文件缺失只警告并隐藏链接 |
| 网页链接错误 | 检查方括号后的圆括号，站内页面用 `/research/` 这样的完整路径。外部链接由你确认是否仍可访问 |
| `[image]` | 用图片软件重新导出标准 JPEG 或 WebP，再同名上传。不要只改扩展名 |
| 内容没有出现 | 检查是否误存到了 `templates/`，是否为 `.md`，报告是否已标记 `presented: true` |
| 没有运行记录 | 确认保存到了 `main`，检查隐藏的工作流文件和 Pages 的 Source |
| `configure-pages` 报错 | 打开 **Settings → Pages** 确认已启用 GitHub Actions，随后手动运行 |
| 安装依赖或测试失败 | 展开相应步骤。临时网络错误可点 **Re-run jobs → Re-run failed jobs**。若持续失败，保留错误日志，避免靠删除测试强行发布 |

### 删除或恢复

**删除条目**。进入相应 `content` 目录，点开要删除的文件，选 **… → Delete file → Commit changes**。关联 PDF 和照片要分别处理。保留目录里的 `.gitkeep`。删除最后一个条目后对应小节会消失。

**恢复文字**。打开当前文件，点 **History**，找到改错之前的记录，点该版本的 **Browse files** 或文件菜单里的 **View file**。打开旧文件，点 **Raw** 复制完整原文。回到 **Code**，确认已选 `main`，点当前文件的 **Edit**，粘贴并提交。不要在旧版浏览页面内直接修改。

**恢复已删除文件或旧 PDF、照片**。从仓库 **Code** 首页点 **Commits**，找到删除或覆盖前的一次提交，点 **Browse files**。进入原路径，打开文件并点 **Download raw file**。回到当前 `main` 的相同目录，通过 **Add file → Upload files** 上传原名文件并提交。已删除的文本也可用 **Create new file** 按原路径重建。

**备份**。每次大改前，打开 **Code** 首页，点绿色 **Code → Download ZIP**，保存到带日期的本地目录。该文件只保留当时的内容快照，不包括完整提交历史、Actions 记录或 Pages 设置。另行备份摄影原片、可编辑文档和域名设置。发现隐私泄露时先停止公开相关内容，再按 [GitHub 敏感数据清理说明](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository) 处理历史。泄露凭据应立即撤销。

## 八、以后使用自定义域名

继续使用免费域名无需任何操作。购买域名后，先在个人账号 **Settings → Pages** 按指引验证域名所有权，再到仓库 **Settings → Pages → Custom domain** 填域名并点 **Save**。按 [GitHub 的域名配置说明](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) 在域名服务商处设置 DNS。子域名如 `www` 通常用 CNAME 指向个人 Pages 主机名，不带协议或路径。根域名记录以官方当时的说明为准。验证完成后启用 **Enforce HTTPS**，手动运行一次工作流。构建会读取 Pages 返回的正式地址，自动更新页内路径、canonical、Open Graph、robots.txt 与站点地图。

## 九、仅供技术维护者

日常编辑不需要安装软件。项目使用 Node.js 24、Astro 7、Marked、YAML 和 Sharp。Playwright Core 仅用于测试。联网环境下依次运行 `npm ci`、`npm test`、`npm run build`。`npm run dev` 可本地查看，内容和媒体在启动前读取，修改后重启。`npm run preview` 预览构建产物。设置 `SITE_URL` 为完整生产地址可测试子路径和站点地图。`npm run test:browser` 需要安装 Google Chrome，会在临时目录独立构建测试数据。只部署 `dist/`。依赖锁定不能保证第三方平台永久兼容，若 GitHub 公告运行环境退役，再单独更新并复测。
