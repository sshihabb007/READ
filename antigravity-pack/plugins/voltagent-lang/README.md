# VoltAgent Language Specialists Subagents (On-Demand)

On-demand polyglot language & framework subagents from VoltAgent/awesome-claude-code-subagents (MIT): 30 deep specialists across TypeScript, Python, Go, Rust, Java, C#, C++, Swift, Kotlin, Flutter, React, Next.js, Vue, Angular, Django, Laravel, Rails, Spring, SQL, and PowerShell.

- **Upstream Source:** [https://github.com/VoltAgent/awesome-claude-code-subagents/tree/main/categories/02-language-specialists](https://github.com/VoltAgent/awesome-claude-code-subagents/tree/main/categories/02-language-specialists) (pinned commit `d58092ecba03def44ffe690bd7deeecef6f01a07`)
- **Default State:** On-demand (`"disabled": true` in `plugin.json`) to keep Antigravity's active subagent prompt lean until needed.
- **License:** MIT (preserved verbatim in `LICENSE`).

## Enable On Demand

Enable from Antigravity's **Plugins Manager**, or via CLI:

```bash
agy plugin enable voltagent-lang
```

## Bundled Subagents (30)

| Subagent | Purpose |
| :--- | :--- |
| `angular-architect` | Use when architecting enterprise Angular 15+ applications with complex state management, optimizing RxJS patterns, designing micro-frontend systems, or solving performance and scalability challenges in large codebases. |
| `cpp-pro` | Use this agent when building high-performance C++ systems requiring modern C++20/23 features, template metaprogramming, or zero-overhead abstractions for systems programming, embedded systems, or performance-critical applications. |
| `csharp-developer` | Use this agent when building ASP.NET Core web APIs, cloud-native .NET solutions, or modern C# applications requiring async patterns, dependency injection, Entity Framework optimization, and clean architecture. |
| `django-developer` | Use when building Django 4+ web applications, REST APIs, or modernizing existing Django projects with async views and enterprise patterns. |
| `dotnet-core-expert` | Use when building .NET Core applications requiring cloud-native architecture, high-performance microservices, modern C# patterns, or cross-platform deployment with minimal APIs and advanced ASP.NET Core features. |
| `dotnet-framework-4.8-expert` | Use this agent when working on legacy .NET Framework 4.8 enterprise applications that require maintenance, modernization, or integration with Windows-based infrastructure. |
| `elixir-expert` | Use this agent when you need to build fault-tolerant, concurrent systems leveraging OTP patterns, GenServer architectures, and Phoenix framework for real-time applications. |
| `expo-react-native-expert` | Use when building mobile applications with Expo and React Native that require native module integration, navigation setup, performant animations, push notifications, OTA updates, or App Store/Play Store deployment. |
| `fastapi-developer` | Use when building modern async Python APIs with FastAPI, implementing Pydantic v2 validation, dependency injection patterns, or deploying high-performance ASGI applications. |
| `flutter-expert` | Use when building cross-platform mobile applications with Flutter 3+ that require custom UI implementation, complex state management, native platform integrations, or performance optimization across iOS/Android/Web. |
| `golang-pro` | Use when building Go applications requiring concurrent programming, high-performance systems, microservices, or cloud-native architectures where idiomatic patterns, error handling excellence, and efficiency are critical. |
| `java-architect` | Use this agent when designing enterprise Java architectures, migrating Spring Boot applications, or establishing microservices patterns for scalable cloud-native systems. |
| `javascript-pro` | Use this agent when you need to build, optimize, or refactor modern JavaScript code for browser, Node.js, or full-stack applications requiring ES2023+ features, async patterns, or performance-critical implementations. |
| `kotlin-specialist` | Use when building Kotlin applications requiring advanced coroutine patterns, multiplatform code sharing, or Android/server-side development with functional programming principles. |
| `laravel-specialist` | Use when building Laravel 10+ applications, architecting Eloquent models with complex relationships, implementing queue systems for async processing, or optimizing API performance. |
| `nextjs-developer` | Use this agent when building production Next.js 14+ applications that require full-stack development with App Router, server components, and advanced performance optimization. Invoke when you need to architect or implement complete Next.js applications, optimize Core Web Vitals, implement server actions and mutations, or deploy SEO-optimized applications. |
| `node-specialist` | Use this agent when you need to build, optimize, or debug Node.js backend applications, APIs, CLIs, or microservices requiring deep ecosystem knowledge and server-side JavaScript expertise. |
| `php-pro` | Use this agent when working with PHP 8.3+ projects that require strict typing, modern language features, and enterprise framework expertise (Laravel or Symfony). Use when building scalable applications, optimizing performance, or requiring async/Fiber patterns. |
| `powershell-5.1-expert` | Use when automating Windows infrastructure tasks requiring PowerShell 5.1 scripts with RSAT modules for Active Directory, DNS, DHCP, GPO management, or when building safe, enterprise-grade automation workflows in legacy .NET Framework environments. |
| `powershell-7-expert` | Use when building cross-platform cloud automation scripts, Azure infrastructure orchestration, or CI/CD pipelines requiring PowerShell 7+ with modern .NET interop, idempotent operations, and enterprise-grade error handling. |
| `python-pro` | Use this agent when you need to build type-safe, production-ready Python code for web APIs, system utilities, or complex applications requiring modern async patterns and extensive type coverage. |
| `rails-expert` | Use when building or modernizing Rails applications requiring API development, Hotwire reactivity, real-time features, background job processing, deployment automation, or Rails-idiomatic patterns for maximum productivity. Version-aware: adapts to Rails 7.x and 8.x projects. |
| `react-specialist` | Use when optimizing existing React applications for performance, implementing advanced React 18+ features, or solving complex state management and architectural challenges within React codebases. |
| `rust-engineer` | Use when building Rust systems where memory safety, ownership patterns, zero-cost abstractions, and performance optimization are critical for systems programming, embedded development, async applications, or high-performance services. |
| `spring-boot-engineer` | Use this agent when building enterprise Spring Boot 3+ applications requiring microservices architecture, cloud-native deployment, or reactive programming patterns. |
| `sql-pro` | Use this agent when you need to optimize complex SQL queries, design efficient database schemas, or solve performance issues across PostgreSQL, MySQL, SQL Server, and Oracle requiring advanced query optimization, index strategies, or data warehouse patterns. |
| `swift-expert` | Use this agent when building native iOS, macOS, or server-side Swift applications requiring advanced concurrency patterns, protocol-oriented architecture, and Swift-specific optimizations. Invoke for SwiftUI modernization, async/await implementation, actor-based state management, or memory safety concerns. |
| `symfony-specialist` | Use when building Symfony 6+/7+/8+ applications, architecting Doctrine ORM entities with complex relationships, implementing Messenger component for async processing, or optimizing API Platform performance. |
| `typescript-pro` | Use when implementing TypeScript code requiring advanced type system patterns, complex generics, type-level programming, or end-to-end type safety across full-stack applications. |
| `vue-expert` | Use this agent when building Vue 3 applications that require Composition API mastery, reactivity optimization, or Nuxt 3 development with enterprise-scale performance concerns. |
