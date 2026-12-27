# Spec Delta

## Purpose
"Ready" is the one thing our scanner signs (`company-specs/evidence`): we looked at this image, and nothing stops a release. This says when the scanner signs, when not, and what happens when it can't answer.

## ADDED Requirements

### Requirement: Ready is for one image and 48 hours
After a look that found nothing against a release, the scanner SHALL sign "ready" for this one image, for 48 hours from the look. It SHALL not sign when a flaw is past its limit (`security-scanning/findings`), a key is inside, the base has ended or left the list, or Security blocked the image, its base or the version of its build (`security-guardrails/rules`). An open exception counts, for its own finding only. A flaw with days left stops nothing.

#### Scenario: Nine days left
- **GIVEN** a serious flaw in `payouts` has had a fix for 5 days
- **WHEN** the scanner looks at `payouts`
- **THEN** it signs "ready", and the finding says that 9 days are left

### Requirement: The signature names the place of the image
The signature SHALL name the image by the place where it lies at GitHub, because whoever checks it looks there.

#### Scenario: Where the image lies
- **WHEN** the scanner signs for an image that was built in `product-api-payments`
- **THEN** the signature names it `ghcr.io/pavedroads/product-api-payments`, and what the scanner writes down names the app, `payments`

### Requirement: Signed only when Pave asks
The scanner SHALL sign only when Pave asks about one image. The daily look SHALL sign nothing: its answer stands on the app's page, "ready, looked at 06:00", behind the sign-in. So a missing signature does not tell a stranger why it is missing.

#### Scenario: An ordinary morning
- **WHEN** the scanner has looked at everything that runs
- **THEN** every app's page has today's answer, and there is no new signature

### Requirement: The newest look counts
Nobody SHALL be able to make a "ready" last longer: after 48 hours the scanner looks again when it is asked, with the lists of that day. When a later look finds something that stops a release, the older "ready" SHALL count no more.

#### Scenario: Three days in staging
- **WHEN** the scanner looked at `refunds` v1.1.0 on Monday, and Sofia wants to put it live on Thursday
- **THEN** the scanner looks again now, and only a new "ready" counts

#### Scenario: Yesterday ready, today not
- **GIVEN** the scanner said "ready" for an image of `payments` yesterday
- **WHEN** this morning's look finds a flaw in it that attackers already use
- **THEN** a yes at nine gives no permit, and the page says why

### Requirement: Two people sign when the scanner can't answer
When an image has had its 30 minutes in staging and the scanner has still not answered, two named people SHALL be able to sign for it in its place, one of them from Security, on the page of `security-guardrails/approval`. When the scanner is back, it SHALL look at that image first. When staging is down, the same two can sign for the 30 minutes.

#### Scenario: A fix that can't wait
- **GIVEN** `payments` needs a fix tonight, and the scanner has not answered since noon
- **WHEN** Daniel and Tom have both signed
- **THEN** Sofia can put the fix live as usual, and the record says "not looked", with both names

#### Scenario: The scanner has said no
- **WHEN** a flaw in `payouts` is past its limit, and Daniel and Tom want to sign in the scanner's place
- **THEN** it is refused, because there is an answer. Only an exception helps (`security-guardrails/exceptions`)

### Requirement: Only the scanner on main can say it
A "ready" from the scanner SHALL count only when the one workflow of this repository signed it, on `main`.

#### Scenario: A branch that finds nothing
- **GIVEN** somebody changed the scanner on a branch, so that it never finds anything
- **WHEN** it signs an image of `refunds`
- **THEN** Pave and the approval service refuse that signature, because it names the branch
