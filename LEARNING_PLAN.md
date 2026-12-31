# Java & Angular Learning Plan — CyberCafe Project

> A hands-on plan built around **this** codebase. Every concept maps to a real file you can open, read, modify, and test.
>
> **Project:** Cyber cafe management system
> **Backend:** Java 17 + Spring Boot 3 + Spring Security + JPA/Hibernate + MySQL (`src/main/java/com/cybercafe/`)
> **Frontend:** Angular 17+ standalone components + Angular Material + Signals + RxJS (`frontend/cyber-cafe-client/src/app/`)

---

## How to Use This Plan

- **One concept per session.** Read the referenced file, then do the exercise.
- **Break things on purpose.** The "fix the bug" exercises use real bugs from this project's history — revert the fix, watch it fail, fix it again.
- **Run both ends.** Backend on `:18000`, frontend on `:3000`. Test every change end-to-end in the browser.
- **Check off boxes** as you go. Don't move on until you can explain the concept without looking.

---

## Phase 1 — Java Fundamentals in Spring (Weeks 1–2)

### 1.1 Dependency Injection & Lombok
- [ ] Read `controller/CashierController.java` — notice `private final` fields + `@RequiredArgsConstructor`
- [ ] Read `controller/CasherRateController.java` — compare its field declarations
- [ ] **Exercise:** Remove `final` from a field in `CasherRateController`. Restart. Call any `/api/v1/rate/*` endpoint. Observe the `NullPointerException`. Explain *why* Lombok skipped it, then restore `final`.
- [ ] **Concepts:** constructor injection, field injection, immutable dependencies, Lombok `@Data`/`@Builder`/`@RequiredArgsConstructor`

### 1.2 JPA Entities & the Constructor Trap
- [ ] Read `model/Member.java`, `model/Online.java`, `model/WeekPrice.java`
- [ ] **Exercise:** Remove `@NoArgsConstructor` from `Member`. Restart. Query members. Read the Hibernate error `No default constructor for entity`. Explain why `@Builder` suppresses the default constructor. Restore the annotation.
- [ ] **Exercise:** In `WeekPrice.java`, remove `@Column(length = 500)` from `price`. Restart. Read the DDL error `Data truncated for column 'price'`. Run `DESCRIBE netbar_weekprice;` in MySQL and compare with the entity. Restore the annotation.
- [ ] **Concepts:** `@Entity`, `@Id`, `@GeneratedValue`, `@Table`, `@Column`, schema auto-update (`ddl-auto=update`), entity lifecycle

### 1.3 Repositories & Custom Queries
- [ ] Read `repository/MemberRepository.java` — note `findByAccount` (derived query) vs `fuzzyQueryMember` (`@Query` JPQL)
- [ ] **Exercise:** Break the JPQL: change `CONCAT('%', :query, '%')` back to `%:query%` and remove the null-check. Call `/api/v1/cashier/members` with no `query` param. Observe the failure. Fix it properly.
- [ ] **Exercise:** Add a new derived query `List<Member> findByMemberNameContaining(String name);` and expose it in a controller endpoint.
- [ ] **Concepts:** `JpaRepository`, derived query methods, `@Query`, `@Param`, `Example` matchers (see `SurfLogicService.findOnlineByMember`)

### 1.4 DTOs & the Builder Pattern
- [ ] Read `model/dto/response/OnlineUserResponse.java` and `model/dto/response/MemberResponse.java`
- [ ] Read how `SurfLogicService.queryOnlineUserList()` maps entities → DTOs with `.builder()`
- [ ] **Exercise (real bug from this project):** Add `nextCostTimestamp` to the Angular model only, then observe it never appears. Trace the data flow: entity has it → DTO lacks it → service doesn't map it. Fix both backend files. This teaches why full-stack fields must be added at *every* layer.
- [ ] **Concepts:** why DTOs exist (decoupling API from DB schema), `@Builder` chains, `LocalDateTime` serialization

### 1.5 Controllers & REST Design
- [ ] Read `controller/CashierController.java` — CRUD for members, machines, areas, member-types, week-prices
- [ ] Read `controller/GlobalExceptionHandler.java` — how `SurfException` becomes a 400 JSON response
- [ ] **Exercise:** Add a new endpoint `GET /api/v1/cashier/members/{id}/balance` returning total balance. Add a `SurfException` throw when member not found and verify the error JSON shape.
- [ ] **Concepts:** `@RestController`, `@RequestMapping`, `@GetMapping`/`@PostMapping`/`@PutMapping`/`@DeleteMapping`, `@PathVariable` vs `@RequestParam` vs `@RequestBody`, `ResponseEntity`, `@RestControllerAdvice`

### 1.6 Spring Security & JWT
- [ ] Read `config/SecurityConfig.java`, `auth/JwtAuthenticationFilter.java`, `service/JwtService.java`, `service/UserService.java`
- [ ] **Exercise:** Call `GET /api/v1/cashier/members` with `curl` and no token → 403. Log in via `POST /api/v1/auth/login`, extract the token, retry with `Authorization: Bearer <token>` → 200. Explain each step.
- [ ] **Exercise:** Temporarily add `.requestMatchers("/api/v1/cashier/**").permitAll()` and observe the 403 disappear. Understand the security trade-off, then revert.
- [ ] **Concepts:** filter chain, `OncePerRequestFilter`, `SecurityContextHolder`, stateless sessions, BCrypt/MD5+salt password checking (see `UserService`), CORS configuration

### 1.7 Transactions & Business Logic
- [ ] Read `service/SurfLogicService.java` — focus on `chargeUser`, `activateUser`, `logOffUser`
- [ ] **Exercise:** Add `log.info` statements before/after `memberRepository.save()` in `chargeUser`. Call the charge endpoint and watch the log. Remove `@Transactional` and reason about what could go wrong on failure.
- [ ] **Concepts:** `@Transactional`, `@Service`, business logic vs data access separation, the big "god service" anti-pattern (and how you'd refactor `SurfLogicService`)

---

## Phase 2 — Angular Fundamentals (Weeks 3–4)

### 2.1 Standalone Components & Project Structure
- [ ] Read `app.routes.ts` — lazy-loaded feature routes with `loadChildren`
- [ ] Read `features/online/online.routes.ts` vs `app.routes.ts` — nested routing
- [ ] Read `layout/layout.component.ts` — the shell with `<router-outlet>`
- [ ] **Exercise:** Create a new feature route `/about` with a standalone component. Wire it into `app.routes.ts` and the layout nav.
- [ ] **Concepts:** standalone vs NgModule, lazy loading, route guards, `router-outlet`, feature folder structure (`features/`, `core/`, `shared/`)

### 2.2 Signals — Modern Angular State
- [ ] Read `features/online/online-users/online-users.component.ts` — `loading = signal(true)`, `onlineUsers = signal([])`
- [ ] Read `core/services/auth.service.ts` — private writable signals exposed as `asReadonly()`
- [ ] **Exercise:** Add a `totalBalance = computed(() => ...)` signal to the online-users component that sums all users' balances. Display it in the header. Then try mutating `onlineUsers` with a plain array push and observe the UI *not* updating — explaining why `.set()`/`.update()` matter.
- [ ] **Concepts:** `signal()`, `computed()`, `effect()`, `.set()/.update()/.asReadonly()`, calling signals in templates `mySignal()`, signals vs plain properties vs `BehaviorSubject`

### 2.3 Dependency Injection & Services
- [ ] Read `core/services/api.service.ts` — single service for all HTTP calls
- [ ] Read how components use `private api = inject(ApiService)` instead of constructor params
- [ ] **Exercise:** Add a new method `getMemberBalance(memberId)` to `ApiService` calling your Phase 1.5 endpoint. Consume it in a component.
- [ ] **Concepts:** `inject()` function, `providedIn: 'root'`, singleton services, HTTP headers/interceptors (read `core/interceptors/`)

### 2.4 Templates, Data Binding & Angular Material Tables
- [ ] Read the `mat-table` section of `online-users.component.ts`
- [ ] Trace: `displayedColumns` array → `*matHeaderRowDef` → `matColumnDef` → `*matCellDef="let user"`
- [ ] **Exercise:** Reorder two columns by editing only the `displayedColumns` array. Then add a new column for a field that exists in the model. Then deliberately reference a column in `displayedColumns` that has no `matColumnDef` and read the console error.
- [ ] **Concepts:** interpolation `{{ }}`, property binding `[dataSource]`, event binding `(click)`, structural directives `*ngIf`/`*ngFor`, `ng-container`, Angular Material modules

### 2.5 Forms — Template-Driven vs Reactive
- [ ] Read `shared/components/charge-member-dialog/charge-member-dialog.component.ts` — template-driven with `[(ngModel)]`
- [ ] Read `features/members/member-list/member-list.component.ts` — reactive forms with `FormBuilder`, `formGroup`, `formControlName`, `valueChanges`
- [ ] **Exercise (real bug from this project):** In member-list, remove the `<form [formGroup]="searchForm">` wrapper around the search input. Observe the console error about `formControlName` needing a parent group. Restore it.
- [ ] **Exercise:** Add validation to the charge dialog: reject negative amounts and amounts over ¥10,000. Show inline error messages.
- [ ] **Concepts:** `FormsModule` vs `ReactiveFormsModule`, two-way binding `[(ngModel)]`, `FormGroup`/`FormControl`, validators, `valueChanges` + RxJS `debounceTime`/`distinctUntilChanged`

### 2.6 RxJS in Practice
- [ ] Read the search debounce in `member-list.component.ts` (`debounceTime(300)`, `distinctUntilChanged()`, `takeUntil()`)
- [ ] Read `dialogRef.afterClosed().subscribe(...)` patterns across dialogs
- [ ] **Exercise:** Remove `debounceTime(300)` from the member search and watch the Network tab fire a request per keystroke. Restore it. Then replace `takeUntil(this.destroy$)` with nothing and reason about the memory leak.
- [ ] **Concepts:** `Observable` vs `Promise`, `subscribe`, operators (`map`, `debounceTime`, `distinctUntilChanged`, `takeUntil`, `switchMap`), `Subject`, unsubscription and `ngOnDestroy`

### 2.7 Dialogs & Component Communication
- [ ] Read `shared/components/confirmation-dialog/confirmation-dialog.component.ts`
- [ ] Read `shared/components/activate-member-dialog/activate-member-dialog.component.ts` — data in via `MAT_DIALOG_DATA`, result out via `dialogRef.close()`
- [ ] Read `shared/components/charge-member-dialog/charge-member-dialog.component.ts` — typed `ChargeMemberData`/`ChargeMemberResult` interfaces
- [ ] **Exercise:** Build a new dialog (e.g., "View Member Details") that receives a member via `MAT_DIALOG_DATA` and returns a result. Open it from the member list and handle the result.
- [ ] **Concepts:** `MatDialog`, `MatDialogRef`, `MAT_DIALOG_DATA`, `afterClosed()`, typed dialog contracts, shared vs feature components

### 2.8 HTTP, Auth & Error Handling
- [ ] Read `core/interceptors/auth.interceptor.ts` and `error.interceptor.ts`
- [ ] Read `core/guards/auth.guard.ts`
- [ ] Read `core/services/auth.service.ts` — localStorage persistence, login/logout flow
- [ ] **Exercise:** Clear `localStorage` manually and navigate to `/members`. Observe the guard redirect to `/login`. Expire/invalid the token and observe the 403 → interceptor behavior.
- [ ] **Concepts:** `HttpInterceptor`, route guards (`CanActivate`), JWT storage trade-offs, centralized error handling, `HttpParams` immutability (real bug: `params.set()` return value must be reassigned)

---

## Phase 3 — Full-Stack Features (Weeks 5–6)

Pick one feature and implement it end-to-end. Each touches every layer you've learned.

### Feature A — Member Balance History
- [ ] **Java:** New `BalanceHistory` entity + repository + table
- [ ] **Java:** Record an entry inside `chargeUser` (`@Transactional` ensures atomicity)
- [ ] **Java:** `GET /members/{id}/balance-history` endpoint + DTO
- [ ] **Angular:** Model interface, `ApiService` method, dialog or page listing history
- [ ] **Test:** Charge a member, verify history row appears in UI

### Feature B — Real-time Online Users (Polling)
- [ ] **Angular:** Add `interval(30000)` + `switchMap` to auto-refresh `onlineUsers`
- [ ] **Angular:** Show a "last updated" timestamp using a signal
- [ ] **Java:** (Optional) Add `lastCostTimestamp` delta computation in `queryOnlineUserList`
- [ ] **Stretch:** Replace polling with WebSockets (`Spring WebSocket` + RxJS `webSocket`)

### Feature C — Fix and Extend the Activate Flow
- [ ] **Angular:** The activate dialog currently loads all members — add server-side search using `getMembers(query)` with debounce
- [ ] **Java:** Add `durationId`/`periodId` pricing selection endpoints (see `DurationPrice`, `PeriodPrice` entities)
- [ ] **Angular:** Extend the activate dialog with a pricing tier dropdown
- [ ] **Test:** Full flow: search member → pick area → pick machine → pick pricing → activate → see user in online list

### Feature D — Refactor the "God Service"
- [ ] **Java:** Identify 3 cohesive method groups in `SurfLogicService` (e.g., member ops, online ops, billing ops)
- [ ] **Java:** Extract them into `MemberService`, `OnlineService`, `BillingService` (some already exist — merge consistently)
- [ ] **Java:** Update controllers to inject the smaller services
- [ ] **Test:** Run existing tests (`src/test/java/`) and manually verify all endpoints
- [ ] **Concepts:** single responsibility, service decomposition, constructor injection at scale

---

## Phase 4 — Testing & Debugging Skills (Ongoing)

- [ ] **Java:** Read `src/test/java/com/cybercafe/service/SurfLogicServiceTest.java` and `MachineServiceTest.java`. Run with `./mvnw test`. Add one new test for `chargeUser`.
- [ ] **Angular:** Read `*.spec.ts` files in `features/areas/`. Run `ng test`. Write a spec for the charge dialog's `hasAnyAmount` getter.
- [ ] **Debugging:** Reproduce each bug in the "Bug Hall of Fame" below from scratch, using only logs and browser DevTools.
- [ ] **Concepts:** JUnit 5 + Mockito, `@SpringBootTest`, Angular `TestBed`, component harnesses, reading stack traces, Network tab, `console.log` vs debugger

---

## Bug Hall of Fame (Real Bugs Fixed in This Project)

Use these as guided exercises — each teaches a distinct lesson:

| # | Bug | File(s) | Lesson |
|---|-----|---------|--------|
| 1 | `surfLogicService` was null → NPE on all `/rate/*` endpoints | `CasherRateController.java` | Lombok `@RequiredArgsConstructor` only injects `final` fields |
| 2 | `No default constructor for entity` | `Member.java`, `Online.java`, `Billing.java`, `Netbar.java` | `@Builder` suppresses the no-args constructor JPA needs |
| 3 | `Data truncated for column 'price'` on startup | `WeekPrice.java` | Entity `@Column` length must match DB schema (`varchar(500)` vs default 255) |
| 4 | Member search returned nothing / errored on empty query | `MemberRepository.java` | JPQL `LIKE` with null params; use `CONCAT` + null guards |
| 5 | Search input did nothing | `member-list.component.ts` | `formControlName` requires a parent `[formGroup]` |
| 6 | Query param never sent | `api.service.ts` | `HttpParams` is immutable — `params = params.set(...)` |
| 7 | `nextCostTimestamp` missing in UI | `OnlineUserResponse.java` + `SurfLogicService.java` | Full-stack fields must be added at entity → DTO → mapper → model → template |
| 8 | 403 on all cashier endpoints | `SecurityConfig.java` / token | JWT expiry, missing `Authorization` header, guard/interceptor flow |

---

## Suggested Weekly Rhythm

| Day | Activity |
|-----|----------|
| Mon | Learn one backend concept + exercise |
| Tue | Learn one frontend concept + exercise |
| Wed | Bug Hall of Fame reproduction |
| Thu | Full-stack feature work (Phase 3) |
| Fri | Tests + review: explain what you learned out loud, no notes |

## Key Files Quick Reference

**Backend**
| File | Teaches |
|------|---------|
| `controller/CashierController.java` | REST controllers, DI, validation |
| `service/SurfLogicService.java` | Business logic, transactions, DTO mapping |
| `repository/MemberRepository.java` | JPA queries |
| `model/Member.java` / `Online.java` | Entities, Lombok, JPA annotations |
| `config/SecurityConfig.java` + `auth/JwtAuthenticationFilter.java` | Security, JWT, filters |
| `controller/GlobalExceptionHandler.java` | Exception handling |

**Frontend**
| File | Teaches |
|------|---------|
| `features/online/online-users/online-users.component.ts` | Signals, Material table, dialogs |
| `features/members/member-list/member-list.component.ts` | Reactive forms, RxJS debounce, CRUD list |
| `core/services/api.service.ts` | HTTP, services, interceptors |
| `core/services/auth.service.ts` | Auth state, signals, localStorage |
| `shared/components/charge-member-dialog/` | Dialogs, template-driven forms, typed data |
| `app.routes.ts` + `core/guards/auth.guard.ts` | Routing, lazy loading, guards |

---

*Generated for the CyberCafe project. Update this doc as you complete phases — check the boxes and add notes on what clicked for you.*
