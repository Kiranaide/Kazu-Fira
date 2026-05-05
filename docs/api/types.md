# Type Reference

## Core Schema Types

| Type | Description | Link |
|------|-------------|------|
| `FormScript` | Recorded form interaction script | [Interface](./typedoc/index/interfaces/FormScript.md) |
| `FormScriptStep` | Single step union type | [Type](./typedoc/index/type-aliases/FormScriptStep.md) |
| `SelectorStrategy` | Selector strategy discriminated union | [Type](./typedoc/index/type-aliases/SelectorStrategy.md) |
| `SelectorFallbacks` | Fallback selector data | [Interface](./typedoc/index/interfaces/SelectorFallbacks.md) |
| `AssertionProperty` | Assertion property type | [Type](./typedoc/index/type-aliases/AssertionProperty.md) |
| `StepTiming` | Step execution timing | [Interface](./typedoc/index/interfaces/StepTiming.md) |

## Result Types

| Type | Description | Link |
|------|-------------|------|
| `AssertionResult` | Assertion execution result | [Interface](./typedoc/index/interfaces/AssertionResult.md) |
| `ReplayPerformanceResult` | Aggregate replay results | [Interface](./typedoc/index/interfaces/ReplayPerformanceResult.md) |

## Configuration Types

| Type | Description | Link |
|------|-------------|------|
| `RecorderOptions` | Recorder configuration | [Interface](./typedoc/index/interfaces/RecorderOptions.md) |
| `ReplayOptions` | Replayer configuration | [Interface](./typedoc/index/interfaces/ReplayOptions.md) |
| `DataDrivenReplayOptions` | Data-driven replayer config | [Interface](./typedoc/index/interfaces/DataDrivenReplayOptions.md) |
| `ScriptContext` | Runtime variable context | [Interface](./typedoc/index/interfaces/ScriptContext.md) |
| `SelectorTypePriority` | Selector priority order | [Type](./typedoc/index/type-aliases/SelectorTypePriority.md) |

## Plugin Types

| Type | Description | Link |
|------|-------------|------|
| `KazuFiraPlugin` | Plugin interface | [Interface](./typedoc/index/interfaces/KazuFiraPlugin.md) |
| `KazuFiraHooks` | Lifecycle hooks | [Interface](./typedoc/index/interfaces/KazuFiraHooks.md) |

## Utility Types

| Type | Description | Link |
|------|-------------|------|
| `ExportOptions` | Export adapter options | [Interface](./typedoc/index/interfaces/ExportOptions.md) |
| `BUILTIN_VARIABLES` | Built-in variable resolvers (`timestamp`, `uuid`, `date`, `randomInt`) | See [Variables guide](../guide/data-driven.md#built-in-variables) |
