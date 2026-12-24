# Contributing to Coach360 AI

Start from `main` and open a focused pull request. Describe the problem, the change and the checks you ran. For interface changes, include a screenshot with fictional data.

## Local checks

From the repository root, run the following commands using the prerequisites in the [README](README.md).

```sh
node --test tests/engine.test.js
python -m unittest discover -s tests -v
```

Submit only material you can contribute under the [project license](LICENSE). Identify third-party sources and applicable permissions. Keep secrets and private records out of commits. Report vulnerabilities through the [security process](SECURITY.md).
