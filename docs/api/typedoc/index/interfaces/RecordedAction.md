# Interface: RecordedAction

Defined in: [packages/core/src/core/types.ts:35](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L35)

Raw recorded action before coalescing into script steps.

## Properties

### delay

```ts
delay: number;
```

Defined in: [packages/core/src/core/types.ts:41](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L41)

***

### id

```ts
id: string;
```

Defined in: [packages/core/src/core/types.ts:36](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L36)

***

### metadata?

```ts
optional metadata?: object;
```

Defined in: [packages/core/src/core/types.ts:42](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L42)

#### fieldLabel?

```ts
optional fieldLabel?: string;
```

#### formId?

```ts
optional formId?: string;
```

#### url

```ts
url: string;
```

#### viewport

```ts
viewport: object;
```

##### viewport.h

```ts
h: number;
```

##### viewport.w

```ts
w: number;
```

***

### selector

```ts
selector: ElementSelector;
```

Defined in: [packages/core/src/core/types.ts:38](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L38)

***

### timestamp

```ts
timestamp: number;
```

Defined in: [packages/core/src/core/types.ts:40](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L40)

***

### type

```ts
type: ActionType;
```

Defined in: [packages/core/src/core/types.ts:37](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L37)

***

### value?

```ts
optional value?: string | boolean | string[];
```

Defined in: [packages/core/src/core/types.ts:39](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L39)
