# BloomTutor

基于 Benjamin Bloom「2 Sigma Problem」（1984）研究的一对一 AI 导师：先为课题写一份可验证的学习大纲，每次只讲一篇自适应课程，下一篇按你标在文中的 `???` 和文末反馈来调整。本包是 BloomTutor 的 AGH 社区插件版本，来源仓库 [Li-Evan/BloomTutor](https://github.com/Li-Evan/BloomTutor)。

## 提供的 Skill

| Skill | 用途 |
|-------|------|
| `bloom-tutor` | 完整辅导循环：大纲 → 每次一篇 → 你的 `???` 与反馈 → 下一篇 → 评估篇 → 总结 |
| `learn-deep` | 一次用五个视角讲透一个新概念 |
| `learn-crossover` | 用你已经会的东西来学新东西 |
| `learn-occam` | 判断某个东西值不值得学、要学多深 |
| `learn-graph` | 画出整个领域的图谱并规划学习路径 |
| `learn-prototype` | 先做出最粗糙的可用版本，再迭代 |
| `learn-feynman` | 让你讲一遍，检查是否真的懂了 |

## 用法

在对话里说：

```text
开个文件夹，帮我学 Rust 的所有权
```

导师会写出 `syllabus.md` 和第一篇 `01.md`。读的时候把没看懂的地方标 `???`，在文末「你的反馈」里写下想法，然后说「我读完了」。下一篇会从你标记的地方接着来。

也可以直接点名 skill：

```text
用 learn-feynman 检验一下我是不是真懂了 TCP 拥塞控制
```

所有内容都是工作区里的纯 Markdown：每个课题一个文件夹（`syllabus.md`、`01.md`、`02.md` …、`summary.md`），工作区根目录维护一个 `learning-log.jsonl` 记录整体学习状态。

## 安装

```bash
agh plugins pack .
agh plugins add ./<生成的 tgz 包>
```

## 说明

- 本插件只注册 `skills`，没有工具、网络请求或遥测；skill 会读写工作区里的 Markdown 文件。
- `bloom-tutor` 的 `references/` 参考资料已随包内置，并在注册时并入 skill 正文，因此不需要再读外部文件。
- 这是社区插件，与任何模型或运行时厂商无关。

## License

MIT，见 [LICENSE](LICENSE)。
