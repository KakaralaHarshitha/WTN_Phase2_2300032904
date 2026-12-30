# Day 13 — GenAI and Backend Evaluation

## Objective

Use an AI assistant to speed up API test design, exception analysis, SQL drafting and code review, while independently checking every result. AI output is a proposal, not proof that code is correct.

## Suggested workflow

1. Run the existing practical's tests and record the baseline.
2. Ask for test cases against the written API contract.
3. Check that the generated cases cover success, invalid input, missing records and duplicate records.
4. Ask for an explanation of an exception using the stack trace and the relevant code.
5. Draft SQL from the actual schema, then run `EXPLAIN` or execute it against test data.
6. Ask for a service-class review. Reproduce each finding in code or tests before changing anything.
7. Re-run the tests and compare the result with the baseline.
8. Document any remaining issue instead of claiming it was fixed.

Do not paste production data, secrets, access tokens, or real student records into a public AI service.

## Practice prompts

### Generate API test cases

> Given this endpoint contract: `POST /students` accepts `studentName`, `department`, `email`, and `marks` (0–100), returns 201 with an ID, and rejects duplicate email. Propose positive and negative test cases with request, expected status and key assertion. Do not write implementation code.

Compare the proposal to the contract; add cases the model missed and remove cases the contract does not promise.

### Explain a Spring exception

> Explain this exception using only the supplied stack trace and method. Identify the first application-owned frame, likely cause, evidence versus hypothesis, and one small test that can confirm the hypothesis. Do not suggest suppressing the exception.

Redact secrets and unrelated personal data before sharing a trace.

### Draft a query

> Given the following table definitions and indexes, write a parameterized query for students in a department with marks above a threshold. Explain the join and filters. Include a verification query and do not assume columns that are not in the schema.

Run the result against a disposable test database and inspect the execution plan. Never run generated destructive SQL against a production database.

### Review a service

> Review this service for correctness, null handling, transaction boundaries and test gaps. Cite exact methods and explain a reproducible failure before recommending a code change. Do not refactor unrelated code.

## Evaluation record template

| Item | Record |
|---|---|
| Prompt and sanitized context | What was supplied |
| AI proposal | Summary of the output |
| Independent verification | Test, query, contract, or documentation checked |
| Change made | Exact change or “none” |
| Test result | Command and observed result |
| Remaining risk | Unverified assumptions or blockers |

## Completion

This practical is complete when you have used one prompt above, checked its output against the real code/schema, recorded verification, and rerun the relevant test suite. Do not describe AI-generated output as verified until you have run that check.
