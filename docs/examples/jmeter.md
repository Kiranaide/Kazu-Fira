# JMeter Example

Export a recorded script to JMeter-compatible format.

JMeter export generates a `.jmx` file that can be imported into Apache JMeter for load testing.

**Directory:** [`examples/jmeter/`](https://github.com/ItsKazu/ITSKAZU-FORM-FILLER-TS-PKG/tree/main/examples/jmeter)

```bash
# Open the .jmx file in JMeter
jmeter -t examples/jmeter/kazu-fira-export.jmx
```

The generated JMeter test plan includes:
- Thread Group with configurable users
- HTTP Request Defaults for base URL
- Individual HTTP requests per form step
- Assertions on response codes
