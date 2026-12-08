# RinSetu (ऋणसेतु) development rules

1. Implement only the phase the user currently requests.
2. Obtain permission before implementing future features.
3. Keep code beginner-friendly, modular, and maintainable.
4. Before coding, explain what you will build and why.
5. Explain the purpose of every new file.
6. Preserve existing working code unless the task requires changing it.
7. Avoid unnecessary dependencies and overengineering.
8. Use environment variables for secrets. Never hardcode credentials. Vite exposes VITE_ variables to the browser, so use them only for public configuration.
9. Use synthetic customer data only during development.
10. Test the implementation before declaring a phase complete. Identify any unperformed checks.
11. Explain the root cause of an error before fixing it. If the cause is uncertain, investigate first.
12. Clearly distinguish working features, mock features, and unfinished features.
13. Maintain these permanent rules in AGENTS.md for future phases.
14. Keep PROGRESS.md current with completed phases, pending phases, test results, and known issues.
15. Stop after completing the requested phase.
