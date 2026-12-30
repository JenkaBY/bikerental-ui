// This class is used to keep labels to be translated
// the rule of usage is:
// 1. case of constant name depends on the storing value
// 2. any signs or spaces are omitted
//  Ex. Save = $localize`Save`;
//      save = $localize`save`;
//      CreateStatus = $localize`Create Status`;
//
export class Labels {
  static readonly Save = $localize`Save`;
  static readonly Saving = $localize`Saving...`;
  static readonly Loading = $localize`Loading...`;
  static readonly Cancel = $localize`Cancel`;
  static readonly Description = $localize`Description`;
  static readonly Name = $localize`Name`;
  static readonly Slug = $localize`Slug`;
  static readonly BusinessSlug = $localize`Business slug`;
  static readonly BusinessSlugHint = $localize`The short name of your business, e.g. velo-riga`;
  static readonly Close = $localize`Close`;
  static readonly Edit = $localize`Edit`;
  static readonly Create = $localize`Create`;

  static readonly SerialNumber = $localize`Serial Number`;
  static readonly Uid = $localize`UID`;
  static readonly Type = $localize`Type`;
  static readonly Status = $localize`Status`;
  static readonly Model = $localize`Model`;
  static readonly CommissionedAt = $localize`Commissioned`; // keep singular label used in templates
  static readonly Condition = $localize`Condition`;
  static readonly ConditionNotes = $localize`Condition Notes`;
  static readonly CreateEquipment = $localize`Create Equipment`;
  static readonly EditEquipment = $localize`Edit Equipment`;
  static readonly FormatDate = $localize`Format Date:`;
  // Added for equipment list
  static readonly Equipment = $localize`Equipment`;
  static readonly SelectAll = $localize`Select all`;
  static readonly Deselect = $localize`Deselect`;
  static readonly All = $localize`All`;
  static readonly Activate = $localize`Activate`;
  static readonly Deactivate = $localize`Deactivate`;
  static readonly StatusChanged = $localize`Status changed`;
  static readonly ErrorOccurred = $localize`Error occurred`;
  static readonly Tariff = $localize`Tariff`;
  static readonly Tariffs = $localize`Tariffs`;
  static readonly TariffsEmptyState = $localize`No tariffs found`;
  static readonly TariffShowInactive = $localize`Show inactive`;
  static readonly TariffEquipmentTypeFilter = $localize`Equipment types`;
  static readonly TariffSortBy = $localize`Sort by`;
  static readonly TariffSortByName = $localize`:tariff sort option:Name`;
  static readonly TariffSortByEquipmentType = $localize`:tariff sort option:Equipment type`;
  static readonly EquipmentEmptyState = $localize`No equipment found`;
  static readonly EquipmentTypesEmptyState = $localize`No equipment types found`;
  static readonly CreateTariff = $localize`Create Tariff`;
  static readonly NewTariffButton = $localize`New Tariff`;
  static readonly NewEquipmentButton = $localize`New Equipment`;
  static readonly NewEquipmentTypeButton = $localize`New Equipment Type`;
  static readonly EditTariff = $localize`Edit Tariff`;
  static readonly PricingType = $localize`Pricing Type`;
  static readonly PricingTypeTitles: Record<string, string> = {
    DEGRESSIVE_HOURLY: $localize`Degressive hourly`,
    FLAT_HOURLY: $localize`Flat hourly`,
    DAILY: $localize`Daily`,
    FLAT_FEE: $localize`Flat fee`,
    SPECIAL: $localize`Special`,
  };

  static readonly PricingTypeDescriptions: Record<string, string> = {
    DEGRESSIVE_HOURLY: $localize`Price decreases over time after the first hour, with configurable minimums.`,
    FLAT_HOURLY: $localize`Flat hourly rate charged for each started hour.`,
    DAILY: $localize`Daily rate with additional overtime hourly charge for extra time.`,
    FLAT_FEE: $localize`One-time flat fee for issuance with optional minimum duration surcharge.`,
    SPECIAL: $localize`Special pricing rules; parameters not required or are configured elsewhere.`,
  };
  static readonly ValidFrom = $localize`Valid From`;
  static readonly ValidTo = $localize`Valid To`;
  static readonly NoEndDate = $localize`No end date`;
  static readonly EquipmentType = $localize`Equipment Type`;
  static readonly Saved = $localize`Saved`;
  static readonly EquipmentTypesPageTitle = $localize`Equipment types`;
  static readonly NavigateToHomeAria = $localize`Navigate to home`;

  static readonly FirstHourPrice = $localize`First Hour Price`;
  static readonly HourlyDiscount = $localize`Hourly Discount`;
  static readonly MinimumHourlyPrice = $localize`Minimum Hourly Price`;
  static readonly HourlyPrice = $localize`Hourly Price`;
  static readonly DailyPrice = $localize`Daily Price`;
  static readonly OvertimeHourlyPrice = $localize`Overtime Hourly Price`;
  static readonly IssuanceFee = $localize`Issuance Fee`;
  static readonly MinimumDurationMinutes = $localize`Minimum Duration (min)`;
  static readonly MinimumDurationSurcharge = $localize`Minimum Duration Surcharge`;
  static readonly NoAdditionalParams = $localize`No additional parameters required`;

  static readonly Customers = $localize`Customers`;
  static readonly CreateCustomer = $localize`Create Customer`;
  static readonly EditCustomer = $localize`Edit Customer`;
  static readonly Phone = $localize`Phone`;
  static readonly FirstName = $localize`First Name`;
  static readonly LastName = $localize`Last Name`;
  static readonly Email = $localize`Email`;
  static readonly BirthDate = $localize`Birth Date`;
  static readonly Comments = $localize`Comments`;
  static readonly SearchByPhone = $localize`Search customer by phone (min. 4 digits)`;
  static readonly CustomersNotFound = $localize`No customers found`;
  static readonly CustomerNotFound = $localize`Customer not found`;

  static readonly RentalHistory = $localize`Rental History`;
  static readonly RentalId = $localize`Rental ID`;
  static readonly CustomerId = $localize`Customer ID`;
  static readonly EquipmentUid = $localize`Equipment UID`;
  static readonly StartedAt = $localize`Started At`;
  static readonly ExpectedReturn = $localize`Expected Return`;
  static readonly OverdueMinutes = $localize`Overdue (min)`;
  static readonly EditRental = $localize`Edit Rental`;

  static readonly PaymentHistory = $localize`Payment History`;
  static readonly SearchByRentalId = $localize`Search by Rental ID`;
  static readonly Amount = $localize`Amount`;
  static readonly PaymentType = $localize`Payment Type`;
  static readonly PaymentMethod = $localize`Payment Method`;
  static readonly Operator = $localize`Operator`;
  static readonly ReceiptNumber = $localize`Receipt Number`;
  static readonly CreatedAt = $localize`Created At`;
  static readonly Search = $localize`Search`;
  static readonly PaymentsNotFound = $localize`No payments found`;

  static readonly Users = $localize`Users`;
  static readonly Username = $localize`Username`;
  static readonly Role = $localize`Role`;
  static readonly UsersPlaceholderMessage = $localize`User management will be available after the authorization API is implemented.`;

  static readonly CustomersTitle = $localize`Customers`;
  static readonly CustomerSearchPlaceholder = $localize`Search by phone`;
  static readonly CustomerSearchInputPlaceholder = $localize`Enter 4 numbers of phone`;
  static readonly CustomerEmptyState = $localize`No customers found`;
  static readonly CustomerBackButton = $localize`Back to customers`;

  static readonly Available = $localize`Available`;
  static readonly BalanceAvailable = $localize`Balance Available`;
  static readonly CustomerBalanceReserved = $localize`Reserved`;
  static readonly ReservedInitially = $localize`Reserved initially`;
  static readonly FinanceShop = $localize`Shop`;
  static readonly FinanceExternal = $localize`External`;

  static readonly CustomerCommentsTitle = $localize`Operator comments`;
  static readonly CustomerNoComments = $localize`No comments yet`;

  static readonly ReservedTransactionsEmpty = $localize`No transactions for this rental yet`;
  static readonly CustomerOpenProfile = $localize`Open full profile`;

  static readonly CustomerProfileTabLabel = $localize`Profile`;
  static readonly CustomerPhoneLabel = $localize`Phone`;
  static readonly PhoneFormatHint = $localize`Example: digits only, e.g. +375291234567`;
  static readonly CustomerFirstNameLabel = $localize`First name`;
  static readonly CustomerLastNameLabel = $localize`Last name`;
  static readonly CustomerEmailLabel = $localize`Email`;
  static readonly CustomerBirthDateLabel = $localize`Date of birth`;
  static readonly CustomerNotesLabel = $localize`Notes`;
  static readonly CustomerEditButton = $localize`Edit`;
  static readonly CustomerSaveSuccess = $localize`Customer profile saved`;
  static readonly CustomerSaveError = $localize`Failed to save customer profile`;

  static readonly CustomerNewButton = $localize`New Customer`;
  static readonly CustomerCreateError = $localize`Failed to create customer`;

  static readonly CustomerRentalsTabLabel = $localize`Rentals`;
  static readonly CustomerRentalsEmptyState = $localize`No rentals found`;
  static readonly CustomerRentalsEmptyFiltered = $localize`No rentals match the selected dates`;
  static readonly CustomerRentalsResetFilter = $localize`Reset filter`;
  static readonly CustomerRentalsFilterFrom = $localize`From`;
  static readonly CustomerRentalsFilterTo = $localize`To`;
  static readonly CustomerRentalsFilterClear = $localize`Clear date filter`;
  static readonly CustomerRentalsFilterToggle = $localize`Filters`;
  static readonly CustomerRentalsFilterActive = $localize`active`;
  static readonly CustomerRentalsViewDetails = $localize`View rental details`;
  static readonly CustomerRentalsEquipmentFallback = $localize`Equipment`;
  static readonly CustomerRentalsCostEstimated = $localize`Estimated`;
  static readonly CustomerRentalsCostNotBilled = $localize`Not billed`;
  static readonly CustomerRentalLoadError = $localize`Failed to load rentals`;
  static readonly CustomerRentalDetailLoadError = $localize`Failed to load rental details`;
  static readonly RentalDraftLoadError = $localize`Failed to load rental draft. Starting fresh.`;

  static readonly RentalStatusDraft = $localize`Draft`;
  static readonly RentalStatusActive = $localize`Active`;
  static readonly RentalStatusCompleted = $localize`Completed`;
  static readonly RentalStatusCancelled = $localize`Cancelled`;
  static readonly RentalStatusDebt = $localize`Debt`;

  static readonly EquipmentItemStatusAssigned = $localize`Assigned`;
  static readonly EquipmentItemStatusActive = $localize`In use`;
  static readonly Rentals = $localize`Rentals`;
  static readonly TodaysHistory = $localize`History`;
  static readonly ActiveRentals = $localize`active rentals`;
  static readonly SortedByReturnTime = $localize`sorted by return time`;
  static readonly Refresh = $localize`Refresh`;
  static readonly FilterDrafts = $localize`Drafts`;
  static readonly Records = $localize`records`;
  static readonly NoActiveRentals = $localize`No active rentals`;
  static readonly OverdueBy = $localize`Overdue by`;
  static readonly Remaining = $localize`remaining`;
  static readonly Returned = $localize`Returned`;
  static readonly NoHistoryRentals = $localize`No rentals`;
  static readonly Ended = $localize`Ended`;
  static readonly ClearAllFilters = $localize`Clear all`;

  static readonly CustomerAccountTabLabel = $localize`Account`;
  static readonly CustomerTopUpButton = $localize`Top Up`;
  static readonly CustomerWithdrawButton = $localize`Withdraw`;
  static readonly CustomerTopUpSuccess = $localize`Balance topped up successfully`;
  static readonly CustomerWithdrawSuccess = $localize`Withdrawal recorded successfully`;
  static readonly CustomerBalanceLoadError = $localize`Failed to load balance`;

  static readonly TopUpDialogTitle = $localize`Top Up`;
  static readonly TopUpAmountLabel = $localize`Amount`;
  static readonly TopUpPaymentMethodLabel = $localize`Payment method`;
  static readonly TopUpConfirmButton = $localize`Confirm`;

  static readonly WithdrawDialogTitle = $localize`Withdraw`;
  static readonly WithdrawAmountLabel = $localize`Amount`;
  static readonly WithdrawPaymentMethodLabel = $localize`Payout method`;
  static readonly WithdrawAvailableHint = $localize`Available`;
  static readonly WithdrawConfirmButton = $localize`Confirm`;

  static readonly MoneyPointLabel = $localize`Rental point`;
  static readonly MoneyPointHint = $localize`The point where the money is received or paid out`;
  static readonly TransactionPointLabel = $localize`Rental point`;

  static readonly PaymentMethodCash = $localize`Cash`;
  static readonly PaymentMethodBankTransfer = $localize`Bank transfer`;
  static readonly PaymentMethodCardTerminal = $localize`Card terminal`;
  static readonly PaymentMethodInternalTransfer = $localize`Internal`;

  static readonly CustomerTransactionsTabLabel = $localize`Transactions`;
  static readonly CustomerTransactionsEmptyState = $localize`No transactions found`;
  static readonly CustomerTransactionsLoadError = $localize`Failed to load transactions`;
  static readonly TransactionAmountLabel = $localize`Amount`;
  static readonly TransactionDateLabel = $localize`Date`;
  static readonly TransactionDescriptionLabel = $localize`Description`;
  static readonly TransactionTypeLabel = $localize`Type`;

  static readonly TransactionKindDeposit = $localize`Deposit`;
  static readonly TransactionKindWithdrawal = $localize`Withdrawal`;
  static readonly TransactionKindHold = $localize`Hold placed`;
  static readonly TransactionKindRelease = $localize`Hold released`;
  static readonly TransactionKindCapture = $localize`Charge`;
  static readonly TransactionKindRefund = $localize`Refund`;
  static readonly TransactionKindAdjustment = $localize`Adjustment`;
  static readonly TransactionKindPenalty = $localize`Penalty`;
  static readonly TransactionKindOther = $localize`Transaction`;

  // ── Admin Transactions ────────────────────────────────────────────────────

  static readonly TransactionsNavLabel = $localize`Transactions`;
  static readonly TransactionFilterLedgerTypes = $localize`Ledger`;
  static readonly TransactionFilterSourceId = $localize`Rental #`;

  static readonly LedgerTypeCash = $localize`Cash`;
  static readonly LedgerTypeCardTerminal = $localize`Card terminal`;
  static readonly LedgerTypeBankTransfer = $localize`Bank transfer`;
  static readonly LedgerTypeRevenue = $localize`Revenue`;
  static readonly LedgerTypeAdjustment = $localize`Adjustment`;
  static readonly LedgerTypeCustomerWallet = $localize`Customer wallet`;
  static readonly LedgerTypeCustomerHold = $localize`Customer hold`;

  static readonly TransactionDirectionCredit = $localize`Credit`;
  static readonly TransactionDirectionDebit = $localize`Debit`;

  static readonly TransactionDetailsTitle = $localize`Transaction details`;
  static readonly TransactionDetailsLoadError = $localize`Failed to load transaction details`;
  static readonly TransactionViewDetails = $localize`View transaction details`;
  static readonly TransactionIdLabel = $localize`Transaction ID`;
  static readonly TransactionReasonLabel = $localize`Reason`;
  static readonly TransactionDeltasTitle = $localize`Money movement`;
  static readonly TransactionBalancesTitle = $localize`Balances after`;
  static readonly TransactionEntriesTitle = $localize`Ledger entries`;
  static readonly TransactionCustomerLedgersTitle = $localize`Customer ledgers`;
  static readonly TransactionSystemLedgersTitle = $localize`System ledgers`;
  static readonly TransactionEntryLedgerColumn = $localize`Ledger`;
  static readonly TransactionEntryDirectionColumn = $localize`Direction`;
  static readonly TransactionEntrySignedDeltaColumn = $localize`Change`;
  static readonly TransactionEntryBalanceAfterColumn = $localize`Balance after`;

  static readonly Duration = $localize`Duration`;
  static readonly DurationMinutes = $localize`Duration (min)`;
  static readonly MinuteShort = $localize`min`;
  static readonly HourShort = $localize`h`;
  static readonly DayShort = $localize`d`;
  static readonly SearchEquipmentPlaceholder = $localize`Search by UID or model...`;
  static readonly ScanQr = $localize`Scan QR`;
  static readonly ComingSoon = $localize`Coming soon`;
  static readonly ScanEquipmentTitle = $localize`Scan equipment QR`;
  static readonly CameraPermissionDenied = $localize`Camera access was denied. Allow it in your browser settings or enter the UID manually.`;
  static readonly NoCameraFound = $localize`No camera found. Enter the UID manually.`;
  static readonly ScannerError = $localize`Could not start the scanner. Enter the UID manually.`;
  static readonly EquipmentNotAvailableOrNotFound = $localize`Equipment not available or not found`;
  static readonly EquipmentAlreadyAdded = $localize`Equipment already added`;
  static readonly EquipmentAdded = $localize`Equipment added`;
  static readonly ScanToReturn = $localize`Scan equipment QR`;
  static readonly EquipmentReturnPageTitle = $localize`Equipment Return`;
  static readonly ScanEquipmentToReturnTitle = $localize`Scan equipment to return`;
  static readonly NoActiveRentalForEquipment = $localize`No active or draft rental holds this equipment`;
  static readonly OpenActiveRentals = $localize`Open active rentals`;
  static readonly ReturnTabHomePoint = $localize`Home point`;
  static readonly ReturnTabOtherPoint = $localize`Other point`;
  static readonly ReturnLookupHint = $localize`Find the customer by phone or scan an item they bring back`;
  static readonly PickedUpAtOtherPoint = $localize`Picked up at another point:`;
  static readonly PickedUpAtThisPoint = $localize`Picked up at this point`;
  static readonly NoOpenRentalsForCustomer = $localize`This customer has no open rentals`;
  static readonly NoOpenRentalForScannedItem = $localize`No open rental holds this item`;
  static readonly DiscountPercent = $localize`Discount (%)`;
  static readonly SpecialPrice = $localize`Special Price`;
  static readonly FullPrice = $localize`Full price`;
  static readonly FixedPrice = $localize`Fixed price`;
  static readonly Fixed = $localize`Fixed`;
  static readonly TotalCost = $localize`Total Cost`;
  static readonly ChangePrice = $localize`Change price`;
  static readonly ChangePriceTitle = $localize`Change price`;
  static readonly ChangePriceSubtitle = $localize`Set a discount or a fixed price for this rental`;
  static readonly Update = $localize`Update`;
  static readonly NewTotal = $localize`New total`;
  static readonly ReturnedEquipment = $localize`Returned equipment`;
  static readonly PricingUpdateSuccess = $localize`Pricing updated`;
  static readonly SpecialTariffNotConfigured = $localize`No special tariff is configured. Ask an administrator to set one up.`;
  static readonly ProjectedBalance = $localize`Balance after payment`;
  static readonly InsufficientBalance = $localize`Insufficient balance`;
  static readonly SaveDraft = $localize`Save Draft`;
  static readonly Next = $localize`Next`;
  static readonly DraftSaved = $localize`Draft saved`;
  static readonly NoEquipmentSelected = $localize`Add at least one item to proceed`;
  static readonly NoAvailableEquipment = $localize`No available equipment`;

  static readonly Confirmation = $localize`Confirmation`;
  static readonly Back = $localize`Back`;
  static readonly TopUpBalance = $localize`Top Up Balance`;
  static readonly RentalSummary = $localize`Rental Summary`;
  static readonly BalanceShortfall = $localize`Shortfall`;
  static readonly CustomerName = $localize`Customer`;
  static readonly GoBack = $localize`Go back`;
  static readonly RentalPrefix = $localize`Rental #`;
  static readonly Expected = $localize`Expected`;
  static readonly DebtAutoCharge = $localize`Balance will be charged automatically once topped up`;
  static readonly Retry = $localize`Retry`;
  static readonly CurrentCost = $localize`Current cost`;
  static readonly FinalCost = $localize`Final cost`;
  static readonly PlannedCost = $localize`Planned cost`;
  static readonly ReturnPoint = $localize`Returned at point`;
  static readonly NotAvailable = $localize`NA`;
  static readonly InRentalSuffix = $localize`in rental`;
  static readonly PlannedDurationLabel = $localize`planned`;
  static readonly ApproxPricePrefix = $localize`≈`;
  static readonly FinalPricePrefix = $localize`=`;
  static readonly ReturnedAt = $localize`returned at`;
  static readonly ShowDetails = $localize`Show details`;
  static readonly CollapseDetails = $localize`Collapse`;
  static readonly Subtotal = $localize`Subtotal`;
  static readonly DiscountLabel = $localize`Discount`;
  static readonly Total = $localize`Total`;
  static readonly ReturnPricing = $localize`Return pricing`;
  static readonly ReturnButton = $localize`Return`;
  static readonly CalculateButton = $localize`Calculate`;
  static readonly CompleteRentalButton = $localize`Complete rental`;
  static readonly QuoteValidFor = $localize`Price valid for`;
  static readonly SecondsUnit = $localize`s`;
  static readonly BrokenEquipment = $localize`Broken`;
  static readonly CancelRental = $localize`Cancel rental`;
  static readonly KeepRental = $localize`Keep rental`;
  static readonly YesCancel = $localize`Yes, cancel`;
  static readonly CancelRentalConfirmation = $localize`Are you sure you want to cancel this rental?`;
  static readonly RentalReturnSuccess = $localize`Equipment returned successfully`;
  static readonly RentalCancelSuccess = $localize`Rental cancelled`;
  static readonly RentalReturnError = $localize`Failed to return equipment. Please try again.`;
  static readonly RentalCancelError = $localize`Failed to cancel rental. Please try again.`;

  static readonly WriteOffDebtButton = $localize`Write off`;
  static readonly WriteOffDebtDialogTitle = $localize`Write off this debt?`;
  static readonly WriteOffDebtDialogMessage = $localize`The outstanding shortfall will be written off and the rental will be closed. This cannot be undone.`;
  static readonly WriteOffDebtConfirmButton = $localize`Write off`;
  static readonly WriteOffDebtSuccess = $localize`Debt written off`;
  static readonly WrittenOffBadge = $localize`Written off`;

  static readonly ReturnDialogTitle = $localize`Confirm equipment return`;
  static readonly ItemsToReturn = $localize`Items to return`;
  static readonly EstimatedCost = $localize`Estimated cost`;
  static readonly TotalCurrent = $localize`Total current`;
  static readonly AmountToRefund = $localize`To refund to customer`;
  static readonly AmountToCollect = $localize`To collect from customer`;
  static readonly NoSettlementNeeded = $localize`No settlement needed`;
  static readonly ConfirmReturnButton = $localize`Confirm return`;

  static readonly AddEquipmentButton = $localize`Add equipment`;
  static readonly Add = $localize`Add`;
  static readonly AddEquipmentDialogTitle = $localize`Add equipment to rental`;
  static readonly AddEquipmentBillingNote = $localize`New items are billed only for the remaining time — the rental's return time does not change.`;
  static readonly RentalAddEquipmentSuccess = $localize`Equipment added to rental`;

  static readonly ReportDamageTitle = $localize`Report damage`;
  static readonly ReportDamageSubtitle = $localize`Select the affected items and describe what happened`;
  static readonly ReportDamageEquipmentLimitHint = $localize`Up to 5 items per report`;
  static readonly ReportDamageConditionLabel = $localize`New condition`;
  static readonly ReportDamageConditionBroken = $localize`Broken`;
  static readonly ReportDamageConditionMaintenance = $localize`Needs maintenance`;
  static readonly ReportDamageDescriptionLabel = $localize`What happened`;
  static readonly ReportDamageDescriptionPlaceholder = $localize`Describe the damage — this is recorded in the equipment's condition history`;
  static readonly ReportDamagePenaltyLabel = $localize`Penalty (optional)`;
  static readonly ReportDamageAvailabilityNote = $localize`Marking items broken or under maintenance removes them from the rentable pool immediately.`;
  static readonly ReportDamageSubmit = $localize`Submit report`;
  static readonly ReportDamageNoItemsSelected = $localize`Select at least one item`;
  static readonly DamageReportCreatedSuccess = $localize`Damage report created`;
  static readonly DamageReportPenaltyChargedSuccess = $localize`Damage report created — penalty charged`;
  static readonly DamageReportPenaltyPendingInfo = $localize`Damage report created. The penalty couldn't be collected yet — it will be charged automatically once the customer tops up.`;
  static readonly ItemsAlreadyReturned = $localize`items already returned`;
  static readonly Apply = $localize`Apply`;

  static readonly PenaltyStatusPending = $localize`Not collected yet`;
  static readonly PenaltyStatusSettled = $localize`Collected`;
  static readonly PenaltyAmountLabel = $localize`Penalty`;

  static readonly DamageReportsNavLabel = $localize`Damage reports`;
  static readonly DamageReportPrefix = $localize`Report #`;
  static readonly DamageReportDetailTitle = $localize`Broken`;
  static readonly DamageReportRentalWarning = $localize`This rental has damage reports`;
  static readonly DamageReportRentalWarningUnpaid = $localize`This rental has an uncollected penalty`;
  static readonly DamageReportLoadError = $localize`Failed to load the damage report`;
  static readonly DamageReportNotFound = $localize`Damage report not found`;
  static readonly DamageReportItemsTitle = $localize`Reported items`;
  static readonly DamageReportConditionChange = $localize`condition change`;
  static readonly DamageReportOperatorLabel = $localize`Reported by`;
  static readonly DamageReportPointLabel = $localize`Rental point`;
  static readonly DamageReportReportedAtLabel = $localize`Reported at`;
  static readonly DamageReportRentalLink = $localize`Open rental`;
  static readonly DamageReportCustomerLink = $localize`Open customer`;
  static readonly DamageReportNoPenalty = $localize`No penalty was charged`;

  static readonly CustomerPenaltiesTabLabel = $localize`Penalties`;
  static readonly CustomerPenaltiesEmptyState = $localize`No damage reports for this customer`;
  static readonly CustomerPenaltiesLoadError = $localize`Failed to load penalties`;
  static readonly CustomerPenaltiesRentalFilter = $localize`Rental #`;
  static readonly CustomerPenaltiesRentalFilterClear = $localize`Show all rentals`;

  static readonly DamageReportsListTitle = $localize`Damage reports`;
  static readonly DamageReportsEmptyState = $localize`No damage reports found`;
  static readonly DamageReportsLoadError = $localize`Failed to load damage reports`;
  static readonly DamageReportFilterEquipmentId = $localize`Equipment ID`;
  static readonly DamageReportFilterRentalId = $localize`Rental ID`;
  static readonly DamageReportFilterCustomerId = $localize`Customer ID`;
  static readonly DamageReportFilterPenaltyStatus = $localize`Penalty status`;
  static readonly DamageReportFilterOutstandingOnly = $localize`Outstanding only`;
  static readonly DamageReportColumnId = $localize`ID`;
  static readonly DamageReportColumnReportedAt = $localize`Reported at`;
  static readonly DamageReportColumnRental = $localize`Rental`;
  static readonly DamageReportColumnPoint = $localize`Point`;
  static readonly DamageReportColumnCustomer = $localize`Customer`;
  static readonly DamageReportColumnDescription = $localize`Description`;
  static readonly DamageReportColumnPenalty = $localize`Penalty`;
  static readonly DamageReportColumnStatus = $localize`Status`;

  static readonly TimeTravelDialogTitle = $localize`Server Time`;
  static readonly TimeTravelReset = $localize`Reset`;

  static readonly PwaUpdateReload = $localize`Reload`;
  static readonly PwaUpdateLater = $localize`Later`;
  static readonly PwaUpdateTitle = $localize`Update available`;
  static readonly PwaUpdateMessage = $localize`A new version of the app is ready. Reload to continue with the latest version.`;
  static readonly PwaUpdateFailed = $localize`Could not apply the update. Please reload the page.`;
  static readonly PwaUnrecoverableTitle = $localize`App needs to be reloaded`;
  static readonly PwaUnrecoverableMessage = $localize`The app could not load part of itself and needs to be reloaded to keep working.`;

  // Authentication
  static readonly Logout = $localize`Logout`;
  static readonly ChangePasswordTitle = $localize`Change your password`;
  static readonly ChangePasswordSubtitle = $localize`Your password must be updated before you can continue.`;
  static readonly BusinessActivationSubtitle = $localize`You signed in with a temporary password. Set your own to activate your business and start working.`;
  static readonly BusinessActivationTemporaryPassword = $localize`Temporary password from the email`;
  static readonly BusinessActivationInProgress = $localize`Getting everything ready…`;
  static readonly BusinessActivationDelayed = $localize`Your password is saved, but the business is not active yet. Wait a moment and try again.`;
  static readonly BusinessActivationInAdminTitle = $localize`Set your password in the admin app`;
  static readonly BusinessActivationInAdminText = $localize`Your business becomes active once you replace the temporary password with your own. Do it in the admin app, then come back here.`;
  static readonly BusinessActivationOpenAdmin = $localize`Open the admin app`;
  static readonly CurrentPassword = $localize`Current password`;
  static readonly NewPassword = $localize`New password`;
  static readonly ConfirmPassword = $localize`Confirm new password`;
  static readonly ChangePasswordCta = $localize`Update password`;
  static readonly PasswordChanged = $localize`Password updated`;
  static readonly AccessDeniedTitle = $localize`Access denied`;
  static readonly AccessDeniedDetail = $localize`You do not have permission to view this page.`;
  static readonly BackToHome = $localize`Back to home`;
  static readonly SignedOutTitle = $localize`You have been signed out`;
  static readonly SignedOutDetail = $localize`Your session has ended. Sign in again to continue.`;
  static readonly SignInAgain = $localize`Sign in again`;

  // ── Health Indicator ──────────────────────────────────────────────────────

  static readonly HealthIndicatorStatusApiLabel = $localize`status API:`;

  // ── Profile & Settings ────────────────────────────────────────────────────

  static readonly AccountMenuAria = $localize`Account menu`;
  static readonly ProfileSettingsNav = $localize`Profile settings`;
  static readonly AccountClient = $localize`Client`;
  static readonly ProfileSaved = $localize`Profile saved`;
  static readonly ProfileAccountTab = $localize`Profile`;
  static readonly ProfileSecurityTab = $localize`Security`;
  static readonly ProfilePreferencesTab = $localize`Preferences`;
  static readonly ProfileConnectedTab = $localize`Connected accounts`;
  static readonly ProfileUploadPhoto = $localize`Upload photo`;
  static readonly ProfileLanguageLabel = $localize`Language`;
  static readonly ProfileLanguageEnglish = $localize`English`;
  static readonly ProfileLanguageRussian = $localize`Russian`;
  static readonly ProfileAppVersion = $localize`App version`;
  static readonly ProfileGoogleTitle = $localize`Google`;
  static readonly ProfileNotConnected = $localize`Not connected`;
  static readonly ProfileGoogleConnect = $localize`Connect`;

  // ── User Management ───────────────────────────────────────────────────────

  static readonly UsersListTitle = $localize`Users`;
  static readonly NewUserButton = $localize`New User`;
  static readonly UsersEmptyState = $localize`No users found`;
  static readonly UsersLoadError = $localize`Failed to load users`;
  static readonly UserColumnUsername = $localize`Username`;
  static readonly UserColumnEmail = $localize`Email`;
  static readonly UserColumnPhone = $localize`Phone`;
  static readonly UserColumnDisplayName = $localize`Display name`;
  static readonly UserColumnRoles = $localize`Roles`;
  static readonly UserColumnStatus = $localize`Status`;
  static readonly UserColumnLastLogin = $localize`Last login`;
  static readonly UserColumnActions = $localize`Actions`;
  static readonly UserStatusActive = $localize`Active`;
  static readonly UserStatusDisabled = $localize`Disabled`;
  static readonly UserLastLoginNever = $localize`Never`;
  static readonly UserEditTooltip = $localize`Edit`;
  static readonly UserResetPasswordTooltip = $localize`Reset password`;
  static readonly UserActivateTooltip = $localize`Activate`;
  static readonly UserDeactivateTooltip = $localize`Deactivate`;
  static readonly UserProtectedTooltip = $localize`This is a protected system account and cannot be modified here`;

  static readonly CreateUserDialogTitle = $localize`New User`;
  static readonly UserUsernameLabel = $localize`Username`;
  static readonly UserEmailLabel = $localize`Email`;
  static readonly AccountPhoneHint = $localize`Example: +375 29 123-45-67`;
  static readonly UserDisplayNameLabel = $localize`Display name`;
  static readonly UserRolesLabel = $localize`Roles`;
  static readonly UserPasswordLabel = $localize`Password (optional)`;
  static readonly UserPasswordHint = $localize`Leave blank to auto-generate a temporary password`;
  static readonly CreateUserConfirmButton = $localize`Create`;
  static readonly CreateUserSuccessNoReveal = $localize`User created successfully`;
  static readonly CreateUserError = $localize`Failed to create user`;

  static readonly EditUserDialogTitle = $localize`Edit User`;
  static readonly UserStatusLabel = $localize`Status`;
  static readonly SaveUserButton = $localize`Save`;
  static readonly EditUserError = $localize`Failed to update user`;

  static readonly DeactivateUserDialogTitle = $localize`Deactivate user`;
  static readonly DeactivateUserDialogMessage = $localize`This will disable the account and revoke all of its active sessions. The user will no longer be able to sign in until reactivated.`;
  static readonly DeactivateUserConfirmButton = $localize`Deactivate`;
  static readonly DeactivateUserError = $localize`Failed to deactivate user`;
  static readonly ActivateUserError = $localize`Failed to activate user`;

  static readonly ResetPasswordDialogTitle = $localize`Reset password`;
  static readonly ResetPasswordDialogMessage = $localize`This will issue a new temporary password, force the user to change it at next login, and revoke all of their active sessions.`;
  static readonly ResetPasswordConfirmButton = $localize`Reset password`;
  static readonly ResetPasswordError = $localize`Failed to reset password`;

  static readonly TemporaryPasswordDialogTitle = $localize`Temporary password`;
  static readonly TemporaryPasswordWarning = $localize`This password is shown only once and cannot be retrieved again. Copy it now and share it securely with the user.`;
  static readonly TemporaryPasswordCopyButton = $localize`Copy`;
  static readonly TemporaryPasswordCopiedConfirmation = $localize`Copied to clipboard`;
  static readonly TemporaryPasswordCopyFailed = $localize`Copy failed — select and copy the password manually`;
  static readonly TemporaryPasswordDoneButton = $localize`Done`;
  static readonly TemporaryPasswordShowButton = $localize`Show password`;
  static readonly TemporaryPasswordHideButton = $localize`Hide password`;

  static readonly AgreementsNavLabel = $localize`Agreements`;
  static readonly AgreementsListTitle = $localize`Agreement Templates`;
  static readonly NewTemplateButton = $localize`New Template`;
  static readonly AgreementColumnVersion = $localize`Version`;
  static readonly AgreementColumnTitle = $localize`Title`;
  static readonly AgreementColumnStatus = $localize`Status`;
  static readonly AgreementColumnCreatedAt = $localize`Created`;
  static readonly AgreementColumnActivatedAt = $localize`Activated`;
  static readonly AgreementColumnDeactivatedAt = $localize`Deactivated`;
  static readonly AgreementColumnActions = $localize`Actions`;
  static readonly AgreementStatusDraft = $localize`Draft`;
  static readonly AgreementStatusActive = $localize`Active`;
  static readonly AgreementStatusDeactivated = $localize`Deactivated`;
  static readonly AgreementEmptyState = $localize`No agreement templates found`;

  static readonly AgreementEditTooltip = $localize`Edit`;
  static readonly AgreementViewTooltip = $localize`View`;
  static readonly AgreementActivateTooltip = $localize`Activate`;
  static readonly AgreementDeleteTooltip = $localize`Delete`;
  static readonly AgreementCopyTooltip = $localize`Copy`;
  static readonly AgreementCopySuccess = $localize`Template copied`;

  static readonly ActivateAgreementDialogTitle = $localize`Activate this template?`;
  static readonly ActivateAgreementDialogMessage = $localize`Activating this template will immediately deactivate the currently active version. Deactivated templates can never be edited or re-activated.`;
  static readonly ActivateAgreementConfirmButton = $localize`Activate`;
  static readonly ActivateAgreementSuccess = $localize`Template activated`;

  static readonly DeleteAgreementDialogTitle = $localize`Delete this template?`;
  static readonly DeleteAgreementDialogMessage = $localize`This draft template will be permanently deleted. This action cannot be undone.`;
  static readonly DeleteAgreementConfirmButton = $localize`Delete`;
  static readonly DeleteAgreementSuccess = $localize`Template deleted`;

  static readonly CreateAgreementDialogTitle = $localize`New Agreement Template`;
  static readonly EditAgreementDialogTitle = $localize`Edit Agreement Template`;
  static readonly ViewAgreementDialogTitle = $localize`Agreement Template`;
  static readonly AgreementTitleLabel = $localize`Title`;
  static readonly AgreementContentLabel = $localize`Content`;
  static readonly SaveAgreementSuccess = $localize`Template saved`;
  static readonly PreviewPdfButton = $localize`Preview PDF`;
  static readonly GeneratingPdfButton = $localize`Generating PDF...`;

  static readonly VariablesReferenceTitle = $localize`Available variables`;
  static readonly VariablesReferenceHint = $localize`Click a variable to insert it into the content at the cursor.`;
  static readonly VariablesReferenceEmpty = $localize`No variables available`;
  static readonly VariablesReferenceExampleLabel = $localize`Example`;

  static readonly AgreementPdfPreviewDialogTitle = $localize`PDF Preview`;
  static readonly AgreementPdfPreviewIframeTitle = $localize`Agreement PDF preview`;
  static readonly DownloadPdfButton = $localize`Download`;

  static readonly SignatureClear = $localize`Clear`;
  static readonly SignatureHint = $localize`Sign here`;

  static readonly SendToSigning = $localize`Send to signing`;
  static readonly AgreementSignedSuccess = $localize`Agreement signed — rental started`;
  static readonly RentalStatusAwaitingSignature = $localize`Awaiting signature`;
  static readonly SignatureStartNote = $localize`The rental starts at the moment of signing`;
  static readonly SignButton = $localize`Sign`;
  static readonly SigningDialogTitle = $localize`Rental Agreement`;
  static readonly AgreementSigned = $localize`Agreement signed`;
  static readonly AgreementVersion = $localize`version`;
  static readonly DownloadAgreementPdf = $localize`Download PDF`;
  static readonly AgreementPdf = $localize`Agreement PDF`;

  static readonly ConsentPrefix = $localize`I confirm that I have read and fully accept the terms of`;
  static readonly ConsentSuffix = $localize`(the "Agreement").`;
  static readonly ViewAgreement = $localize`View Agreement`;
  static readonly HideAgreement = $localize`Hide Agreement`;
  static readonly ConsentSignBelowNote = $localize`By signing below, I confirm that I have reviewed the safety rules for using the rented equipment described in the Agreement, agree to comply with them, and confirm that my signature constitutes my informed and voluntary acceptance of the Agreement.`;

  // ── Admin Analytics ─────────────────────────────────────────────────────

  static readonly AnalyticsNavLabel = $localize`Analytics`;
  static readonly AnalyticsPageTitle = $localize`Revenue Analytics`;
  static readonly AnalyticsRefreshButton = $localize`Refresh`;
  static readonly AnalyticsFreshnessNote = $localize`Figures are eventually consistent — a just-completed rental may take a few seconds to appear.`;
  static readonly AnalyticsEmptyState = $localize`No activity in the selected range`;
  static readonly AnalyticsLoadError = $localize`Failed to load the report`;

  static readonly AnalyticsOperatorsTab = $localize`By Operator`;
  static readonly AnalyticsOperatorFilterLabel = $localize`Operator`;
  static readonly AnalyticsAllOperatorsOption = $localize`All operators`;
  static readonly AnalyticsDimensionColumnOperator = $localize`Operator`;

  static readonly AnalyticsPointsTab = $localize`By Point`;
  static readonly AnalyticsPointFilterLabel = $localize`Rental point`;
  static readonly AnalyticsAllPointsOption = $localize`All points`;
  static readonly AnalyticsDimensionColumnPoint = $localize`Rental point`;

  static readonly AnalyticsEquipmentTypesTab = $localize`By Equipment Type`;
  static readonly AnalyticsEquipmentUnitsTab = $localize`By Unit`;
  static readonly AnalyticsEquipmentTypeFilterLabel = $localize`Equipment type`;
  static readonly AnalyticsAllEquipmentTypesOption = $localize`All equipment types`;
  static readonly AnalyticsEquipmentTypeScopeLabel = $localize`Equipment type`;
  static readonly AnalyticsDimensionColumnEquipmentType = $localize`Equipment type`;
  static readonly AnalyticsEquipmentUnitFilterLabel = $localize`Unit`;
  static readonly AnalyticsAllEquipmentUnitsOption = $localize`All units`;
  static readonly AnalyticsDimensionColumnEquipmentUnit = $localize`Unit`;
  static readonly AnalyticsSelectTypePrompt = $localize`Select an equipment type to see revenue per unit.`;
  static readonly AnalyticsUnattributedHintEquipment = $localize`Revenue whose equipment is unknown. Included in the totals but not in any row.`;
  static readonly AnalyticsDrillDownTooltip = $localize`View revenue per unit for this type`;

  static readonly AnalyticsGranularityLabel = $localize`Granularity`;
  static readonly AnalyticsGranularityDay = $localize`Day`;
  static readonly AnalyticsGranularityWeek = $localize`Week`;
  static readonly AnalyticsGranularityMonth = $localize`Month`;
  static readonly AnalyticsGranularityTotal = $localize`Total`;

  static readonly AnalyticsGroupRevenue = $localize`Revenue`;
  static readonly AnalyticsGroupForgone = $localize`Forgone`;
  static readonly AnalyticsGroupCashMovement = $localize`Cash movement`;

  static readonly AnalyticsMetricAccruedRentalRevenue = $localize`Accrued rental revenue`;
  static readonly AnalyticsMetricAccruedRentalRevenueHint = $localize`Revenue recognized as rentals run, regardless of payment status.`;
  static readonly AnalyticsMetricPaidRentalRevenue = $localize`Paid rental revenue`;
  static readonly AnalyticsMetricPaidRentalRevenueHint = $localize`The portion of accrued revenue actually collected from customers.`;
  static readonly AnalyticsMetricWrittenOffAmount = $localize`Written off`;
  static readonly AnalyticsMetricWrittenOffAmountHint = $localize`Revenue forgone via debt write-off. Not subtracted from accrued revenue.`;
  static readonly AnalyticsMetricPenaltyRevenue = $localize`Penalty revenue`;
  static readonly AnalyticsMetricPenaltyRevenueHint = $localize`Revenue from penalties charged to customers.`;
  static readonly AnalyticsMetricWalletDeposits = $localize`Wallet deposits`;
  static readonly AnalyticsMetricWalletDepositsHint = $localize`Cash moved into customer wallets. Not revenue.`;
  static readonly AnalyticsMetricWalletWithdrawals = $localize`Wallet withdrawals`;
  static readonly AnalyticsMetricWalletWithdrawalsHint = $localize`Cash moved out of customer wallets. Not revenue.`;

  static readonly AnalyticsRentalRevenueCard = $localize`Rental revenue`;
  static readonly AnalyticsNetWalletMovement = $localize`Net wallet movement`;
  static readonly AnalyticsBarAccrued = $localize`:revenue bar:Accrued`;
  static readonly AnalyticsBarPaid = $localize`:revenue bar:Paid`;
  static readonly AnalyticsBarDeferred = $localize`:revenue bar:Deferred`;
  static readonly AnalyticsDeposits = $localize`:wallet movement:Deposits`;
  static readonly AnalyticsWithdrawals = $localize`:wallet movement:Withdrawals`;
  static readonly AnalyticsMetricSelectorLabel = $localize`Chart metric`;
  static readonly AnalyticsBucketColumn = $localize`Period`;
  static readonly AnalyticsExpandBucketTooltip = $localize`Show breakdown`;
  static readonly AnalyticsUnattributedRow = $localize`Unattributed`;
  static readonly AnalyticsNoPointRow = $localize`No point`;
  static readonly AnalyticsMetricDeferredPaidRevenue = $localize`Deferred paid revenue`;
  static readonly AnalyticsMetricDeferredPaidRevenueHint = $localize`Payments captured before the rental lines are known. They move into paid rental revenue once the rental is completed.`;
  static readonly AnalyticsUnattributedHint = $localize`Revenue whose opening operator is unknown. Included in the totals but not in any operator row.`;

  static readonly AnalyticsCustomersTab = $localize`By Customer`;
  static readonly AnalyticsCustomerSummaryHeading = $localize`Customer summary`;
  static readonly AnalyticsCustomerListHeading = $localize`Top customers`;

  static readonly AnalyticsCustomerCountsGroupLabel = $localize`Customers`;
  static readonly AnalyticsCountActiveCustomers = $localize`Active customers`;
  static readonly AnalyticsCountActiveCustomersHint = $localize`Distinct customers with at least one money movement in the selected range. Never the sum of the per-period figures.`;
  static readonly AnalyticsCountNewCustomers = $localize`New customers`;
  static readonly AnalyticsCountNewCustomersHint = $localize`Customers registered within the selected range.`;
  static readonly AnalyticsCountRegisteredCustomers = $localize`Registered customers`;
  static readonly AnalyticsCountRegisteredCustomersHint = $localize`All customers registered as of the end of the range. Anchored to the end date, so reopening a past report never changes it.`;
  static readonly AnalyticsCustomerCountsOperatorNote = $localize`The operator filter narrows the money figures only — customer counts always cover the whole business.`;

  static readonly AnalyticsActiveCustomersSeriesLabel = $localize`Active customers`;
  static readonly AnalyticsBucketActiveCustomersHint = $localize`Distinct customers active in this period. Not additive across periods.`;

  static readonly AnalyticsCustomerColumn = $localize`Customer`;
  static readonly AnalyticsCustomersEmptyState = $localize`No customer had any money movement in the selected range`;
  static readonly AnalyticsCustomerListNote = $localize`Only customers with money movement in the range are listed. Registered but inactive customers appear in the counts above.`;
  static readonly AnalyticsCustomerReconciliationNote = $localize`Summed across all customers, each metric equals the grand total of the By Operator report for the same range.`;
  static readonly AnalyticsSortAscending = $localize`Sort ascending`;
  static readonly AnalyticsSortDescending = $localize`Sort descending`;
  static readonly AnalyticsCustomerDrillDownTooltip = $localize`See what this customer's money went on`;

  static readonly AnalyticsCustomerBreakdownTitle = $localize`Equipment breakdown`;
  static readonly AnalyticsBackToCustomers = $localize`Back to customers`;
  static readonly AnalyticsCustomerBreakdownEmptyState = $localize`This customer had no equipment activity in the selected range`;
  static readonly AnalyticsCustomerBreakdownNote = $localize`Written-off amounts and wallet movement have no equipment dimension and are not shown here.`;
  static readonly AnalyticsUnknownCustomer = $localize`Unknown customer`;

  static readonly RentalTitle = $localize`Rental`;
  static readonly OpenRental = $localize`Open rental`;
  static readonly OpenTransactionsList = $localize`Open transactions list`;
  static readonly OpenDamageReportsList = $localize`Open damage reports list`;
  static readonly Cost = $localize`Cost`;
  static readonly RentalDetailsTitle = $localize`Rental details`;
  static readonly RentalDetailsEmptyState = $localize`Select a rental from the list to see its details`;
  static readonly RentalDetailsLoadError = $localize`Failed to load rental details`;
  static readonly RentalDetailsPanelLabel = $localize`Rental details panel`;
  static readonly RentalOutstandingDebt = $localize`Outstanding debt`;
  static readonly RentalColumnId = $localize`Id`;
  static readonly RentalColumnCustomer = $localize`Customer`;
  static readonly RentalOpenCustomer = $localize`Open customer profile`;
  static readonly RentalTableLabel = $localize`Rentals table`;
  static readonly RentalSortBy = $localize`Sort by`;
  static readonly RentalTransactionsTitle = $localize`Transactions`;
  static readonly RentalTransactionsEmpty = $localize`No transactions for this rental`;
  static readonly RentalDamageReportsTitle = $localize`Damage and penalties`;
  static readonly RentalDamageReportsEmpty = $localize`No damage reports for this rental`;
  static readonly NoData = $localize`No data`;
  static readonly ShowAll = $localize`Show all`;
  static readonly ShowLess = $localize`Show less`;
  static readonly RentalPeriodLabel = $localize`Rental period`;

  static readonly Points = $localize`Rental points`;
  static readonly PointNew = $localize`New Point`;
  static readonly PointsEmpty = $localize`No rental points yet`;
  static readonly PointRegisterTitle = $localize`Register rental point`;
  static readonly PointSlugHint = $localize`Unique among the points of your business. Cannot be changed after registration`;
  static readonly PointLocationTitle = $localize`Location and time zone`;
  static readonly PointTimeZoneHint = $localize`Filled in from the chosen city. You can choose another zone.`;
  static readonly PointLocationMissing = $localize`Location not set`;
  static readonly PointTimeZoneMissing = $localize`Time zone not set`;
  static readonly PointIncompleteNotice = $localize`This point has no location or time zone yet. Edit the point to complete them.`;
  static readonly PointSavedAddresses = $localize`Saved addresses`;
  static readonly PointColumnLocation = $localize`:points-table|Points table column header:Location`;
  static readonly GeoCountry = $localize`:geo picker:Country`;
  static readonly GeoCity = $localize`:geo picker:City`;
  static readonly GeoStreet = $localize`Street and building`;
  static readonly GeoTimeZone = $localize`:geo picker:Time zone`;
  static readonly GeoCountryFirstHint = $localize`Choose the country first`;
  static readonly GeoCityNewHint = $localize`Not in the list: this city will be added when you save`;
  static readonly GeoNoMatches = $localize`No matches`;
  static geoLocationUnknown(id: string): string {
    return $localize`Unknown location #${id}:id:`;
  }
  static readonly PointContactsTitle = $localize`Contacts`;
  static readonly PointFillFromUsers = $localize`Fill from users`;
  static readonly PointFillFromUsersSearch = $localize`Search users by name, phone or email`;
  static readonly PointFillFromUsersEmpty = $localize`No matching users with contacts`;
  static readonly PointPrimaryPhone = $localize`Primary phone`;
  static readonly PointAdditionalPhone = $localize`Additional phone`;
  static readonly PointStatusActive = $localize`Active`;
  static readonly PointStatusInactive = $localize`Inactive`;
  static readonly PointStatusClosed = $localize`Permanently closed`;
  static readonly PointActivate = $localize`Activate`;
  static readonly PointDeactivate = $localize`Deactivate`;
  static readonly PointClosePermanently = $localize`Close permanently`;
  static readonly PointCloseConfirmTitle = $localize`Close rental point permanently?`;
  static readonly PointCloseConfirmMessage = $localize`A permanently closed point cannot be reopened or edited. This action cannot be undone.`;
  static readonly PointClosedReadOnly = $localize`This point is permanently closed and can no longer be edited.`;
  static readonly PointClosedSuccess = $localize`Rental point closed permanently`;
  static readonly PointSaved = $localize`Rental point saved`;
  static readonly PointColumnPoint = $localize`:points-table|Points table column header:Point`;
  static readonly PointColumnStatus = $localize`Status`;
  static readonly PointColumnCash = $localize`Cash in drawer`;
  static readonly PointColumnTerminal = $localize`Terminal`;
  static readonly PointColumnBank = $localize`Bank`;
  static readonly PointSummaryNotInBank = $localize`Money not yet in the bank`;
  static readonly PointSummaryDrawers = $localize`Drawers`;
  static readonly PointSummaryTerminals = $localize`Terminals`;
  static readonly PointSummaryCollections = $localize`Collections`;
  static readonly PointSummarySettlements = $localize`Settlements`;
  static readonly PointShowClosed = $localize`Show closed points`;
  static readonly PointsLoadFailed = $localize`Rental points could not be loaded`;
  static readonly PointMoneyUnavailable = $localize`Point balances are not available yet`;
  static readonly PointBackButton = $localize`Back to rental points`;
  static readonly PointNotFound = $localize`Rental point not found`;
  static readonly PointTabProfile = $localize`Profile`;
  static readonly PointTabCash = $localize`:Point detail tab|Point detail tab:Cash`;
  static readonly PointTabTransfers = $localize`Collections`;
  static readonly PointTabOperations = $localize`Operations`;
  static readonly PointTabResults = $localize`:Point detail tab|Point detail tab:Results`;
  static readonly PointResultRevenue = $localize`:Point result figure|Point result figure:Revenue`;
  static readonly PointResultCorrections = $localize`:Point result figure|Point result figure:Corrections`;
  static readonly PointResultTotal = $localize`:Point result figure|Point result figure:Result`;
  static readonly PointResultTotalHint = $localize`Revenue plus corrections`;
  static readonly PointResultCollections = $localize`:Point result figure|Point result figure:Cash collections`;
  static readonly PointResultTerminalSettlements = $localize`:Point result figure|Point result figure:Terminal settlements`;
  static readonly PointResultTransfersHint = $localize`Money moved to the bank; not part of the result`;
  static readonly PointResultsLoadFailed = $localize`Results could not be loaded`;
  static readonly PointMovementKindsLabel = $localize`Movement types`;
  static readonly PointMovementKindsAll = $localize`All types`;
  static readonly PointPositionCash = $localize`:Point money position|Point money position:Cash`;
  static readonly PointPositionTerminal = $localize`:Point money position:Terminal`;
  static readonly PointPositionBank = $localize`:Point money position:Bank`;
  static readonly PointMovementKindRentalPayment = $localize`Rental payment`;
  static readonly PointMovementKindCollection = $localize`Cash collection`;
  static readonly PointMovementKindTerminalSettlement = $localize`Terminal settlement`;
  static readonly PointMovementKindShiftDiscrepancy = $localize`Shift discrepancy`;
  static readonly PointMovementColumnDate = $localize`Date and time`;
  static readonly PointMovementColumnType = $localize`Type`;
  static readonly PointMovementColumnCustomer = $localize`Customer`;
  static readonly PointMovementColumnRecordedBy = $localize`Recorded by`;
  static readonly PointMovementColumnAmount = $localize`Amount`;
  static readonly PointMovementColumnBalance = $localize`Balance after`;
  static readonly PointMovementPositionLabel = $localize`Position`;
  static readonly PointMovementOrderLabel = $localize`Order`;
  static readonly PointMovementOrderNewest = $localize`Newest first`;
  static readonly PointMovementOrderOldest = $localize`Oldest first`;
  static readonly PointMovementsEmpty = $localize`No movements in this period`;
  static readonly PointMovementsLoadFailed = $localize`Movements could not be loaded`;
  static readonly PointTransfersEmpty = $localize`No collections or settlements in this period`;
  static readonly PointCashCardTitle = $localize`Cash drawer`;
  static readonly PointTerminalCardTitle = $localize`Terminal account`;
  static readonly PointBankCardTitle = $localize`Bank account`;
  static readonly PointShiftOpening = $localize`Shift opening`;
  static readonly PointShiftExpectedCash = $localize`Expected cash`;
  static readonly PointShiftNone = $localize`No shift is running`;
  static readonly PointShiftLoadFailed = $localize`The running shift could not be loaded`;
  static readonly PointShiftMovementsTitle = $localize`Shift cash movements`;
  static readonly PointShiftMovementsEmpty = $localize`No cash movements in this shift`;
  static readonly PointCollectCash = $localize`Collect cash`;
  static readonly PointCloseShift = $localize`Close shift`;
  static readonly PointRecordSettlement = $localize`Record settlement`;
  static readonly PointCollectionNotActiveHint = $localize`Cash can be collected only at an active point`;
  static readonly PointSettlementClosedHint = $localize`Settlements cannot be recorded at a permanently closed point`;
  static readonly OperatorNavCash = $localize`:Operator bottom navigation|Operator bottom navigation item:Cash`;
  static readonly OperatorHandInCash = $localize`Hand in cash`;
  static readonly OperatorHandInConfirmTitle = $localize`Hand in cash?`;
  static readonly OperatorHandInNote = $localize`Instant and cannot be cancelled — if it was a mistake, an administrator corrects it`;
  static readonly OperatorHandInConfirm = $localize`Hand in`;
  static readonly OperatorCashHandedIn = $localize`Cash handed in`;
  static readonly OperatorReceiptTime = $localize`Time`;
  static readonly OperatorReceiptRemaining = $localize`Remaining in drawer`;
  static readonly Done = $localize`Done`;
  static readonly ShiftClosureShiftRow = $localize`Shift`;
  static readonly ShiftClosureConfirmTitle = $localize`Close shift?`;
  static readonly ShiftClosureCounted = $localize`Counted amount`;
  static readonly ShiftClosureDifference = $localize`Difference`;
  static readonly ShiftClosureMatches = $localize`Matches`;
  static readonly ShiftClosureNote = $localize`A closed shift cannot be reopened`;
  static readonly ShiftClosureClosedAt = $localize`Closed at`;
  static readonly ShiftClosureAlreadyClosed = $localize`This shift is already closed`;
  static readonly ShowMore = $localize`Show more`;
  static readonly PointMoveSourceLabel = $localize`:point money move|Where the money leaves from:From`;
  static readonly PointMoveDestinationLabel = $localize`:point money move|Where the money goes to:To`;
  static readonly PointMoveBankAccount = $localize`Bank account`;
  static readonly PointMoveAmount = $localize`Amount`;
  static readonly PointMoveAvailable = $localize`Available`;
  static readonly PointMoveAll = $localize`:point money move|Fill the whole available amount:All`;
  static readonly PointMoveRemainingRow = $localize`Remaining`;
  static readonly PointMoveSettlementDate = $localize`Settlement date`;
  static readonly PointMoveContinue = $localize`Continue`;
  static readonly PointMoveConfirm = $localize`Confirm`;
  static readonly PointMoveConfirmCollectionTitle = $localize`Confirm cash collection`;
  static readonly PointMoveConfirmSettlementTitle = $localize`Confirm settlement`;
  static readonly PointMoveNote = $localize`This entry cannot be cancelled; a mistake is corrected by an adjustment.`;
  static readonly PointPeriodFrom = $localize`From`;
  static readonly PointPeriodTo = $localize`To`;
  static readonly UnknownUser = $localize`Unknown user`;
  static readonly CurrentPoint = $localize`Current rental point`;
  static readonly NoWorkingPoint = $localize`No working point assigned`;
  static readonly EquipmentPoint = $localize`Rental point`;
  static readonly EquipmentInTransit = $localize`In transit`;

  static readonly BusinessSettingsNavLabel = $localize`Business settings`;
  static readonly BusinessNavLabel = $localize`:admin nav business page:Business`;
  static readonly BusinessPageSubtitle = $localize`Your business details, how it operates, and every change made.`;
  static readonly BusinessTabProfile = $localize`:business page tab:Profile`;
  static readonly BusinessTabHistory = $localize`:business page tab:Business history`;
  static readonly BusinessTabSettingsHistory = $localize`:business page tab:Settings history`;
  static readonly BusinessHistoryFilterKind = $localize`Type of change`;
  static readonly BusinessHistoryFilterAll = $localize`:business history filter:All changes`;
  static readonly BusinessHistoryFieldStatus = $localize`:business history field:Status`;
  static readonly BusinessHistoryFieldExport = $localize`:business history field:Export ID`;
  static readonly BusinessHistoryFieldFailureReference = $localize`:business history field:Failure reference`;
  static readonly BusinessSectionAdministrator = $localize`:business profile section:Administrator`;
  static readonly BusinessEditDetails = $localize`Edit details`;
  static readonly BusinessEditDialogTitle = $localize`Edit business details`;
  static readonly BusinessLocationCountryLocked = $localize`The location must stay in the country this business was registered in.`;
  static readonly BusinessReadOnlyFieldsHint = $localize`Time zone and currency are set when the business is registered.`;
  static readonly BusinessStaleVersion = $localize`Someone else changed these details. Reload to see the latest version. Your changes are not saved yet.`;
  static readonly BusinessDetailsSaved = $localize`Business details saved`;
  static readonly BusinessClosedReadOnly = $localize`This business is closed. Its details can no longer be changed.`;
  static readonly BusinessLoadError = $localize`Couldn't load your business details.`;
  static readonly BusinessUnknownUser = $localize`Unknown user`;
  static readonly BusinessChangeAdministrator = $localize`Change administrator`;
  static readonly BusinessAdminSelectLabel = $localize`New administrator`;
  static readonly BusinessAdminSelectHint = $localize`Only active users with the Admin role can be chosen.`;
  static readonly BusinessAdminNoCandidates = $localize`There is no other active admin user. Give someone the Admin role in Users first.`;
  static readonly BusinessAdminGoToUsers = $localize`Go to Users`;
  static readonly BusinessAdminContinue = $localize`Continue`;
  static readonly BusinessAdminConfirmText = (name: string, business: string) =>
    $localize`${name}:name: will become the designated administrator of ${business}:business:. You keep your Admin role and access.`;
  static readonly BusinessAdminChanged = (name: string) =>
    $localize`${name}:name: is now the administrator`;
  static readonly BusinessSettingsSubtitle = $localize`Rules and defaults that apply to the whole rental network`;
  static readonly BusinessSettingsTabSettings = $localize`:business settings tab:Settings`;
  static readonly BusinessSettingsTabHistory = $localize`Change history`;
  static readonly BusinessSettingsEmptyState = $localize`No business settings are available.`;
  static readonly BusinessSettingsLoadError = $localize`Business settings could not be loaded.`;
  static readonly BusinessSettingColumnSetting = $localize`:business setting column:Setting`;
  static readonly BusinessSettingColumnValue = $localize`Current value`;
  static readonly BusinessSettingColumnSource = $localize`:business setting column|Where the current value comes from:Source`;
  static readonly BusinessSettingColumnDefault = $localize`Default`;
  static readonly BusinessSettingColumnActions = $localize`:business setting column:Actions`;
  static readonly BusinessSettingSourceBusiness = $localize`Set by administrator`;
  static readonly BusinessSettingSourceDefault = $localize`:business setting source:Default`;
  static readonly BusinessSettingSourcePoint = $localize`:business setting source:Rental point`;
  static readonly BusinessSettingSourceDerived = $localize`:business setting source:From city`;
  static readonly BusinessSettingSourceNotDeclared = $localize`:business setting source:Not declared`;
  static readonly BusinessSettingEditTooltip = $localize`Change value`;
  static readonly BusinessSettingResetTooltip = $localize`Reset to default`;
  static readonly BusinessSettingHistoryTooltip = $localize`Show change history`;
  static readonly BusinessSettingDialogTitle = $localize`Change setting`;
  static readonly BusinessSettingValueLabel = $localize`:business setting:New value`;
  static readonly BusinessSettingCurrentValue = $localize`:business setting:Current value`;
  static readonly BusinessSettingDefaultValue = $localize`Default value`;
  static readonly BusinessSettingRulesTitle = $localize`Rules`;
  static readonly BusinessSettingNoRules = $localize`No additional rules`;
  static readonly BusinessSettingSaveSuccess = $localize`Setting saved`;
  static readonly BusinessSettingUnsupported = $localize`This kind of setting cannot be edited in this version of the console.`;
  static readonly BusinessSettingResetDialogTitle = $localize`Reset to default?`;
  static readonly BusinessSettingResetConfirmButton = $localize`:business setting:Reset`;
  static readonly BusinessSettingResetSuccess = $localize`Setting reset to default`;
  static readonly BusinessSettingMinutesUnit = $localize`:minutes unit short:min`;
  static readonly SettingBooleanOn = $localize`:setting boolean:On`;
  static readonly SettingBooleanOff = $localize`:setting boolean:Off`;
  static readonly PlatformSettingsNavLabel = $localize`Platform settings`;
  static readonly PlatformSettingsSubtitle = $localize`Installation-wide switches and limits that apply to every business`;
  static readonly PlatformSettingsEmptyState = $localize`No platform settings are available.`;
  static readonly PlatformSettingsLoadError = $localize`Platform settings could not be loaded.`;
  static readonly PlatformSettingSourceStored = $localize`Set by platform manager`;
  static readonly SettingSelfRegistrationOpenLabel = $localize`Self sign-up open`;
  static readonly SettingSelfRegistrationOpenHint = $localize`When off, new businesses cannot sign up on their own.`;
  static readonly SettingSelfRegistrationSourceLimitLabel = $localize`Sign-ups per network address`;
  static readonly SettingSelfRegistrationSourceLimitHint = $localize`How many sign-ups one network address may make within the window.`;
  static readonly SettingSelfRegistrationSourceWindowLabel = $localize`Sign-up limit window`;
  static readonly SettingSelfRegistrationSourceWindowHint = $localize`Length of the window the per-address limit is counted over.`;
  static readonly SettingSelfRegistrationDailyCapLabel = $localize`Daily sign-up cap`;
  static readonly SettingSelfRegistrationDailyCapHint = $localize`Most sign-ups accepted across the platform per UTC day.`;

  static businessSettingResetDialogMessage(description: string, value: string): string {
    return $localize`“${description}:description:” will return to its default value: ${value}:value:.`;
  }

  static readonly SettingPatternPartDay = $localize`:date pattern part:day`;
  static readonly SettingPatternPartMonth = $localize`:date pattern part:month`;
  static readonly SettingPatternPartYear = $localize`:date pattern part:year`;
  static readonly SettingPatternPartHour = $localize`:date pattern part:hour`;
  static readonly SettingPatternPartMinute = $localize`:date pattern part:minute`;
  static readonly SettingPatternPartTimeOfDay = $localize`:date pattern part:time of day`;

  static settingRuleRange(min: string, max: string): string {
    return $localize`From ${min}:min: to ${max}:max:`;
  }
  static settingRuleRangeMin(min: string): string {
    return $localize`At least ${min}:min:`;
  }
  static settingRuleRangeMax(max: string): string {
    return $localize`At most ${max}:max:`;
  }
  static settingRuleScale(maxScale: string): string {
    return $localize`At most ${maxScale}:maxScale: decimal places`;
  }
  static settingRuleLength(min: string, max: string): string {
    return $localize`From ${min}:min: to ${max}:max: characters`;
  }
  static settingRuleLengthMin(min: string): string {
    return $localize`At least ${min}:min: characters`;
  }
  static settingRuleLengthMax(max: string): string {
    return $localize`Up to ${max}:max: characters`;
  }
  static readonly SettingRuleSingleLine = $localize`A single line, without line breaks`;
  static readonly SettingRuleTrimmed = $localize`No spaces at the start or end`;
  static settingRuleRequiredParts(parts: string): string {
    return $localize`Must contain: ${parts}:parts:`;
  }
  static settingRuleForbiddenParts(parts: string): string {
    return $localize`Must not contain: ${parts}:parts:`;
  }
  static settingRuleUnknown(type: string): string {
    return $localize`Rule: ${type}:type:`;
  }

  static readonly SettingViolationType = $localize`Enter a number.`;
  static readonly SettingViolationWholeMinutes = $localize`Enter a whole number of minutes.`;
  static settingViolationScale(maxScale: string): string {
    return $localize`Use at most ${maxScale}:maxScale: decimal places.`;
  }
  static settingViolationRange(rule: string): string {
    return $localize`Out of range: ${rule}:rule:.`;
  }
  static settingViolationLength(rule: string): string {
    return $localize`Wrong length: ${rule}:rule:.`;
  }
  static readonly SettingViolationSingleLine = $localize`The text must be on a single line.`;
  static readonly SettingViolationTrimmed = $localize`Remove the spaces at the start or end.`;
  static readonly SettingViolationPatternMalformed = $localize`This is not a valid date and time pattern.`;
  static readonly SettingViolationPatternUnformattable = $localize`This pattern cannot be used to print a date and time.`;
  static settingViolationPatternMissing(parts: string): string {
    return $localize`The pattern is missing: ${parts}:parts:.`;
  }
  static readonly SettingViolationPatternTimeOfDay = $localize`A date pattern must not contain a time of day.`;
  static readonly SettingViolationBlank = $localize`The value must not be empty.`;
  static settingViolationUnknown(code: string): string {
    return $localize`The value breaks the rule “${code}:code:”.`;
  }

  static readonly SettingHistoryColumnChangedAt = $localize`Changed at`;
  static readonly SettingHistoryColumnChange = $localize`:setting history column:Change`;
  static readonly SettingHistoryColumnAuthor = $localize`Changed by`;
  static readonly SettingHistoryKindSet = $localize`:setting change kind:New value`;
  static readonly SettingHistoryKindReset = $localize`:setting change kind:Reset to default`;
  static readonly SettingHistoryFilterAll = $localize`All settings`;
  static readonly SettingHistoryEmptyState = $localize`No changes found for the selected filters.`;
  static readonly SettingHistoryLoadError = $localize`The change history could not be loaded.`;

  static readonly SettingQuoteTtlLabel = $localize`:business setting name:Price quote validity`;
  static readonly SettingQuoteTtlHint = $localize`How long an issued rental price quote stays valid before it has to be calculated again.`;
  static readonly SettingDebtWriteOffToleranceLabel = $localize`:business setting name:Debt write-off tolerance`;
  static readonly SettingDebtWriteOffToleranceHint = $localize`A customer debt shortfall below this amount may be written off.`;
  static readonly SettingTimeIncrementLabel = $localize`:business setting name:Rental time rounding step`;
  static readonly SettingTimeIncrementHint = $localize`Rental time is rounded up to a multiple of this step before the cost is calculated.`;
  static readonly SettingOvertimeForgivenessLabel = $localize`:business setting name:Forgiven overtime`;
  static readonly SettingOvertimeForgivenessHint = $localize`Overtime up to this length past the planned return is not charged. 0 means overtime is never forgiven.`;
  static readonly SettingEarlyReturnWindowLabel = $localize`:business setting name:Free early return window`;
  static readonly SettingEarlyReturnWindowHint = $localize`Equipment returned within this time after the rental started is free of charge. 0 means there is no free window.`;
  static readonly SettingAgreementDateTimePatternLabel = $localize`:business setting name:Agreement date and time format`;
  static readonly SettingAgreementDateTimePatternHint = $localize`How dates with a time are written on the rental agreement document.`;
  static readonly SettingAgreementDatePatternLabel = $localize`:business setting name:Agreement title date format`;
  static readonly SettingAgreementDatePatternHint = $localize`How the date is written in the title of the rental agreement document.`;
  static readonly SettingSignaturePlaceholderLabel = $localize`:business setting name:Signature box text`;
  static readonly SettingPointValuesTitle = $localize`Rental points`;
  static readonly SettingPointColumnPoint = $localize`:setting point column:Rental point`;
  static readonly SettingPointColumnValue = $localize`:setting point column:Value`;
  static readonly SettingPointColumnOrigin = $localize`:setting point column:Origin`;
  static readonly SettingPointOwnValue = $localize`Own value`;
  static readonly SettingPointInheritedValue = $localize`Inherited from business`;
  static readonly SettingPointValuesEmpty = $localize`No rental points yet.`;
  static readonly SettingPointResetDialogTitle = $localize`Remove the point's own value?`;
  static readonly SettingPointResetSuccess = $localize`The rental point now inherits the business value`;
  static readonly SettingHistoryBusinessLevel = $localize`:setting history level:Whole business`;
  static settingPointDialogTitle(point: string): string {
    return $localize`Change setting for ${point}:point:`;
  }
  static settingPointResetDialogMessage(point: string, value: string): string {
    return $localize`“${point}:point:” will inherit the business value: ${value}:value:.`;
  }
  static settingHistoryPointLevel(point: string): string {
    return $localize`:setting history level:Rental point: ${point}:point:`;
  }
  static readonly SettingCurrencySymbolLabel = $localize`:business setting name:Currency symbol`;
  static readonly SettingCurrencySymbolHint = $localize`Shown next to amounts on screen. Documents keep the currency code. Without a value, the default symbol of the business currency is used.`;
  static readonly SettingSignaturePlaceholderHint = $localize`The text printed in the empty signature box of the rental agreement document.`;

  static readonly DatePatternLegendTitle = $localize`Pattern symbols`;
  static readonly DatePatternLegendIntro = $localize`Letters in the pattern are replaced by parts of the date; dots, dashes, slashes, spaces and commas are printed as is.`;
  static readonly DatePatternLegendExampleDate = $localize`Examples are for Thursday, 5 March 2026, 09:07:00.`;
  static readonly DatePatternSymbolYear4 = $localize`Year, four digits (2026)`;
  static readonly DatePatternSymbolYear2 = $localize`Year, last two digits (26)`;
  static readonly DatePatternSymbolMonth2 = $localize`Month, two digits (03)`;
  static readonly DatePatternSymbolMonth1 = $localize`Month, without a leading zero (3)`;
  static readonly DatePatternSymbolMonthShort = $localize`Month, short name (Mar)`;
  static readonly DatePatternSymbolMonthFull = $localize`Month, full name (March)`;
  static readonly DatePatternSymbolDay2 = $localize`Day of the month, two digits (05)`;
  static readonly DatePatternSymbolDay1 = $localize`Day of the month, without a leading zero (5)`;
  static readonly DatePatternSymbolWeekdayShort = $localize`Day of the week, short name (Thu)`;
  static readonly DatePatternSymbolWeekdayFull = $localize`Day of the week, full name (Thursday)`;
  static readonly DatePatternSymbolHour24 = $localize`Hour 00–23, two digits (09)`;
  static readonly DatePatternSymbolHour24Short = $localize`Hour 0–23, without a leading zero (9)`;
  static readonly DatePatternSymbolHour12 = $localize`Hour 01–12, two digits, use with “a” (09)`;
  static readonly DatePatternSymbolAmPm = $localize`AM or PM`;
  static readonly DatePatternSymbolMinute = $localize`Minutes, two digits (07)`;
  static readonly DatePatternSymbolSecond = $localize`Seconds, two digits (00)`;
  static readonly DatePatternSymbolLiteral = $localize`Text in single quotes is printed as is`;
  static readonly DatePatternSymbolCaseNote = $localize`Letter case matters: MM is the month, mm is minutes.`;

  static readonly PlatformDashboardTitle = $localize`Platform Dashboard`;
  static readonly PlatformManagersNavLabel = $localize`Platform managers`;
  static readonly PlatformManagersListTitle = $localize`Platform managers`;
  static readonly PlatformManagersEmptyState = $localize`No platform managers yet.`;
  static readonly NewPlatformManagerButton = $localize`New Platform Manager`;
  static readonly CreatePlatformManagerDialogTitle = $localize`New platform manager`;
  static readonly CreatePlatformManagerConfirmButton = $localize`Create`;
  static readonly CreatePlatformManagerSuccessNoReveal = $localize`Platform manager created. Share the password you set with them securely.`;
  static readonly PlatformManagerColumnCreated = $localize`Created`;
  static readonly PlatformManagerOwnAccountTooltip = $localize`You cannot deactivate your own account`;
  static readonly DeactivatePlatformManagerDialogTitle = $localize`Deactivate platform manager`;
  static readonly DeactivatePlatformManagerDialogMessage = $localize`This will disable the account and revoke all of its active sessions. It cannot be reactivated from here.`;

  static readonly ClientsNavLabel = $localize`Clients`;
  static readonly ClientsListTitle = $localize`Clients`;
  static readonly ClientsEmptyState = $localize`No clients match the filter.`;
  static readonly ClientsLoadFailed = $localize`The clients could not be loaded.`;
  static readonly ClientSearchPlaceholder = $localize`Name, legal name or slug`;
  static readonly NewClientButton = $localize`New Client`;
  static readonly RegisterClientDialogTitle = $localize`Register client`;
  static readonly EditClientDialogTitle = $localize`Edit client`;
  static readonly RegisterClientConfirmButton = $localize`Register`;
  static readonly ClientRegisteredSuccess = $localize`Client registered.`;
  static readonly ClientUpdatedSuccess = $localize`Client updated.`;
  static readonly ClientNotFound = $localize`The client could not be loaded.`;
  static readonly ClientStaleVersion = $localize`This client was changed by someone else. Reload it to see the latest details, then edit again.`;
  static readonly ClientReload = $localize`Reload`;
  static readonly ClientSlug = $localize`Slug`;
  static readonly ClientDisplayName = $localize`Display name`;
  static readonly ClientLegalName = $localize`Legal name`;
  static readonly ClientRegistrationNumber = $localize`Registration number`;
  static readonly ClientContactEmail = $localize`Contact email`;
  static readonly ClientContactPhone = $localize`Contact phone`;
  static readonly ClientCurrency = $localize`Currency`;
  static readonly ClientCurrencyHint = $localize`Filled in from the country, e.g. EUR, USD, BYN. Cannot be changed later.`;
  static readonly ClientBusinessLocation = $localize`Business location`;
  static readonly ClientBusinessLocationHint = $localize`The country of this location is the client's country.`;
  static readonly ClientTimeZone = $localize`:client field:Time zone`;
  static readonly ClientPointsTitle = $localize`Rental points`;
  static readonly ClientOverviewTab = $localize`Overview`;
  static readonly ClientPointsStatusFilter = $localize`Status`;
  static readonly ClientPointsAllStatuses = $localize`All statuses`;
  static readonly ClientPointsColumnName = $localize`Name`;
  static readonly ClientPointsColumnSlug = $localize`Slug`;
  static readonly ClientPointsColumnLocation = $localize`Location`;
  static readonly ClientPointsColumnTimeZone = $localize`Time zone`;
  static readonly ClientPointsColumnStatus = $localize`Status`;
  static readonly ClientPointsEmptyState = $localize`This client has no rental points with this status.`;
  static readonly ClientCreatedAt = $localize`Registered`;
  static readonly ClientUpdatedAt = $localize`Last changed`;
  static readonly ClientStatusDraft = $localize`Draft`;
  static readonly ClientStatusActive = $localize`Active`;
  static readonly ClientStatusSuspended = $localize`Suspended`;
  static readonly ClientStatusClosed = $localize`Closed`;
  static readonly ClientStatusWaitingForConfirmation = $localize`Waiting for confirmation`;
  static readonly ClientStatusConfirmationExpired = $localize`Confirmation expired`;
  static readonly ClientStatusInactive = $localize`:client status:Inactive (never confirmed)`;
  static readonly ClientSendTemporaryPassword = $localize`Send a temporary password`;
  static ClientTemporaryPasswordSent(until: string): string {
    return $localize`A temporary password is on its way by email. It is valid until ${until}:until:.`;
  }
  static readonly ClientTemporaryPasswordNotAllowed = $localize`A temporary password cannot be sent now: the business is no longer waiting for it, or its administrator has already set a password.`;
  static readonly ClientContactEmailAccountHint = $localize`The temporary password is sent here`;
  static readonly ClientAccountSection = $localize`Administrator account`;
  static readonly ClientAccountHint = $localize`The administrator receives a temporary password by email and replaces it at the first sign-in`;
  static readonly ClientAccountDisplayName = $localize`Administrator name`;
  static readonly ClientAccountUsername = $localize`Administrator username`;
  static readonly ClientNotificationsTitle = $localize`Email history`;
  static readonly ClientNotificationsEmptyState = $localize`No emails have been sent to this client yet`;
  static readonly ClientNotificationsLoadError = $localize`The email history could not be loaded.`;
  static readonly ClientNotificationColumnCreatedAt = $localize`:client email:Created`;
  static readonly ClientNotificationColumnKind = $localize`:client email:Kind`;
  static readonly ClientNotificationColumnRecipient = $localize`Recipient`;
  static readonly ClientNotificationColumnStatus = $localize`:client email:Status`;
  static readonly ClientNotificationColumnAttempts = $localize`Attempts`;
  static readonly ClientNotificationColumnSentAt = $localize`:client email:Sent`;
  static readonly ClientNotificationColumnFailure = $localize`Failure reason`;
  static readonly ClientNotificationKindBusinessRegistered = $localize`Business registered`;
  static readonly ClientNotificationKindPasswordSetupLink = $localize`Password setup link`;
  static readonly ClientNotificationKindExportReady = $localize`Data export download link`;
  static readonly ClientNotificationKindExportPassword = $localize`Data export password`;
  static readonly ClientNotificationKindExportFailed = $localize`Data export failed`;
  static readonly ClientNotificationKindTemporaryPassword = $localize`:email kind:Temporary password`;
  static readonly ClientNotificationStatusPending = $localize`:email delivery:Pending`;
  static readonly ClientNotificationStatusSent = $localize`:email delivery:Delivered`;
  static readonly ClientNotificationStatusFailed = $localize`:email delivery:Failed`;
  static readonly ClientNotificationFailureUnreachable = $localize`Mail server unreachable`;
  static readonly ClientNotificationFailureTimeout = $localize`Mail server timed out`;
  static readonly ClientNotificationFailureAuthentication = $localize`Mail server rejected the credentials`;
  static readonly ClientNotificationFailureSendFailed = $localize`The email could not be sent`;
  static readonly ClientNotificationFailureRecipientUnknown = $localize`Recipient could not be found`;
  static readonly ClientNotificationFailureUnknown = $localize`Unknown delivery error`;
  static readonly PasswordLinkTitle = $localize`Set your password`;
  static readonly PasswordLinkSubtitle = $localize`Choose the password for your administrator account`;
  static readonly PasswordLinkCta = $localize`Set password`;
  static readonly PasswordLinkDoneTitle = $localize`Password set`;
  static readonly PasswordLinkDoneText = $localize`You can now sign in at your business's admin address from the email.`;
  static readonly TemporaryPasswordPageTitle = $localize`New temporary password`;
  static readonly TemporaryPasswordChecking = $localize`Checking the link…`;
  static readonly TemporaryPasswordOpenFromEmail = $localize`Open this page with the link from the email that brought your temporary password.`;
  static readonly TemporaryPasswordValidTitle = $localize`Your temporary password still works`;
  static readonly TemporaryPasswordValidUntil = $localize`Valid until:`;
  static readonly TemporaryPasswordValidText = $localize`Sign in with the password from the email. If it expires, open the link from the email again to get a new one.`;
  static readonly TemporaryPasswordRenewTitle = $localize`Get a new temporary password`;
  static readonly TemporaryPasswordRenewText = $localize`Your temporary password has expired. We can send a new one to the administrator's email.`;
  static readonly TemporaryPasswordRenewCta = $localize`Send a new password`;
  static readonly TemporaryPasswordChangedMeanwhile = $localize`Something changed while the request was processed, so nothing was sent. Try again.`;
  static readonly TemporaryPasswordRequestedTitle = $localize`New password requested`;
  static readonly TemporaryPasswordRequestedText = $localize`The email with the new temporary password is on its way. It can take a few minutes. Use the link in that email from now on.`;
  static readonly TemporaryPasswordLimitTitle = $localize`Request limit reached`;
  static readonly TemporaryPasswordLimitText = $localize`You cannot request more temporary passwords yourself. Contact a platform manager to get a new one.`;
  static readonly TemporaryPasswordUnusableText = $localize`This link cannot be used. If you received a newer email, use the link in it. Otherwise contact a platform manager.`;
  static readonly LinkInvalidTitle = $localize`Link is not valid`;
  static readonly LinkInvalidText = $localize`This link cannot be used. Ask the person who sent it for a new one.`;
  static readonly ClientActivateAction = $localize`Activate`;
  static readonly ClientSuspendAction = $localize`Suspend`;
  static readonly ClientResumeAction = $localize`Resume`;
  static readonly ClientCloseAction = $localize`Close client`;
  static readonly ClientStatusReason = $localize`:client status change:Reason`;
  static readonly ClientStatusReasonOptional = $localize`Reason (optional)`;
  static readonly ClientStatusConfirm = $localize`Confirm`;
  static readonly ClientStatusChangedSuccess = $localize`Client status changed.`;
  static readonly ClientCloseFinalWarning = $localize`Closing is final: a closed client cannot be reopened or edited, and its people lose access for good.`;
  static readonly ClientSuspendWarning = $localize`The client's people will be refused on every request until the client is resumed.`;
  static readonly ClientInactiveReadOnlyHint = $localize`This client never confirmed its sign-up and became inactive. Its details can no longer be changed, and its address name can be registered again.`;
  static readonly ClientClosedReadOnlyHint = $localize`This client is closed. Its details can no longer be changed.`;
  static readonly ClientStatusStale = $localize`This client was changed by someone else. Reload it and try again.`;
  static readonly ClientHistoryTitle = $localize`Change history`;
  static readonly ClientHistorySystemAuthor = $localize`:client change author:System`;
  static readonly ClientHistoryKindRegistered = $localize`Registered`;
  static readonly ClientHistoryKindDetailsChanged = $localize`Details changed`;
  static readonly ClientHistoryKindStatusChanged = $localize`Status changed`;
  static readonly ClientHistoryKindExportRequested = $localize`Data export requested`;
  static readonly ClientHistoryKindExportReady = $localize`Data export ready`;
  static readonly ClientHistoryKindExportFailed = $localize`Data export failed`;
  static readonly ClientHistoryKindExportDownloaded = $localize`Data export downloaded`;
  static readonly ClientHistoryKindExportDeleted = $localize`Data export deleted`;
  static readonly ClientHistoryKindRestored = $localize`Restored from backup`;
  static readonly ClientHistoryColumnChangedAt = $localize`:client change column:When`;
  static readonly ClientHistoryColumnKind = $localize`:client change column:Change`;
  static readonly ClientHistoryColumnAuthor = $localize`:client change column:Author`;
  static readonly ClientHistoryColumnFields = $localize`:client change column:Fields`;
  static readonly ClientHistoryReason = $localize`Reason`;
  static readonly ClientHistoryEmptyState = $localize`No changes recorded yet.`;
  static readonly ClientHistoryLoadError = $localize`The change history could not be loaded.`;

  static readonly GatewaySignUpPrompt = $localize`Running a rental business without an account yet?`;
  static readonly GatewaySignUpLink = $localize`Register your business`;
  static readonly SignUpTitle = $localize`Register your rental business`;
  static readonly SignUpSubtitle = $localize`Create your business and its administrator account. It becomes active when you replace the temporary password from the email with your own.`;
  static readonly ClientSettingsSection = $localize`Location and settings`;
  static readonly ClientRecordSection = $localize`Record`;
  static readonly SignUpBusinessSection = $localize`Business`;
  static readonly SignUpContactSection = $localize`Contacts`;
  static readonly SignUpBusinessGroup = $localize`Business name and address`;
  static readonly SignUpAdminGroup = $localize`Business administrator account`;
  static readonly SignUpLocationSection = $localize`Location, currency and time zone`;
  static readonly SignUpSlug = $localize`Business address name`;
  static readonly SignUpSlugUnlock = $localize`Edit the business address name`;
  static readonly SignUpSlugLock = $localize`Follow the display name again`;
  static readonly SignUpAddressesPreview = $localize`Your app addresses will be:`;
  static readonly SignUpAddressesFollowSlug = $localize`The addresses change automatically with the business address name.`;
  static readonly SignUpSlugHint = $localize`Part of your admin and operator addresses. Suggested from the display name.`;
  static readonly SignUpSlugChecking = $localize`Checking availability…`;
  static readonly SignUpSlugAvailable = $localize`This address name is available`;
  static readonly SignUpSlugUnavailable = $localize`This address name is not available. Choose another one.`;
  static readonly SignUpSlugMalformed = $localize`This address name is not in a valid format.`;
  static readonly SignUpAccountHint = $localize`You sign in with this username. We will send a temporary password to the email below.`;
  static readonly SignUpSubmit = $localize`Register business`;
  static readonly SignUpSuccessTitle = $localize`Your business is registered`;
  static readonly SignUpSuccessText = $localize`We are sending an email with a temporary password and the addresses below. Sign in to the admin app with your username and that password, then set your own to activate the business.`;
  static readonly SignUpAdminAddress = $localize`Admin address`;
  static readonly SignUpOperatorAddress = $localize`Operator address`;
  static readonly SignUpGoToAdmin = $localize`Go to admin sign-in`;

  static readonly ClientRebuildsTitle = $localize`Reporting data rebuilds`;
  static readonly ClientRebuildsHint = $localize`A rebuild recounts the client's daily report figures from its recorded facts and compares them with the stored ones.`;
  static readonly ClientRebuildStart = $localize`Rebuild reporting data`;
  static readonly ClientRebuildRunningHint = $localize`A rebuild is running. The list updates by itself.`;
  static readonly ClientRebuildConfirmTitle = $localize`Rebuild reporting data?`;
  static readonly ClientRebuildConfirmMessage = $localize`The client's report figures will be recounted in the background. This may take several minutes.`;
  static readonly ClientRebuildConfirm = $localize`Start rebuild`;
  static readonly ClientRebuildStarted = $localize`Rebuild started`;
  static readonly ClientRebuildsLoadError = $localize`Could not load the rebuilds.`;
  static readonly ClientRebuildsEmptyState = $localize`No rebuilds yet.`;
  static readonly RebuildColumnStartedAt = $localize`Started`;
  static readonly RebuildColumnFinishedAt = $localize`Finished`;
  static readonly RebuildColumnStatus = $localize`Status`;
  static readonly RebuildColumnRequestedBy = $localize`Started by`;
  static readonly RebuildColumnResult = $localize`Result`;
  static readonly RebuildStatusRunning = $localize`Running`;
  static readonly RebuildStatusSucceeded = $localize`Succeeded`;
  static readonly RebuildStatusFailed = $localize`Failed`;
  static readonly RebuildStatusAbandoned = $localize`Abandoned`;
  static readonly RebuildNoDifferences = $localize`No differences`;
  static RebuildDifferencesCount(count: number): string {
    return $localize`Differences: ${count}:count:`;
  }
  static readonly RebuildDetailsTitle = $localize`Reporting data rebuild`;
  static readonly RebuildDetailsLoadError = $localize`Could not load the rebuild.`;
  static readonly RebuildRunningNotice = $localize`The rebuild is running. This page updates by itself when it finishes.`;
  static readonly RebuildDifferencesAlertTitle = $localize`Differences found`;
  static readonly RebuildDifferencesAlertText = $localize`The recounted figures differ from the stored ones. Stop and investigate before starting another rebuild.`;
  static readonly RebuildFailedTitle = $localize`The rebuild failed`;
  static readonly RebuildAbandonedText = $localize`The rebuild was abandoned before it finished.`;
  static readonly RebuildComparisonTitle = $localize`Comparison per table`;
  static readonly RebuildColumnTable = $localize`Table`;
  static readonly RebuildColumnRows = $localize`Rows, before → after`;
  static readonly RebuildColumnFigures = $localize`Figures, before → after`;
  static readonly RebuildDifferencesTitle = $localize`Differences`;
  static readonly RebuildColumnDate = $localize`Business date`;
  static readonly RebuildColumnSubject = $localize`Subject`;
  static readonly RebuildColumnMetric = $localize`Metric`;
  static readonly RebuildColumnBefore = $localize`Before`;
  static readonly RebuildColumnAfter = $localize`After`;
  static readonly RebuildColumnDelta = $localize`Change`;
  static RebuildDifferencesTruncated(shown: number, total: number): string {
    return $localize`Showing the first ${shown}:shown: of ${total}:total: differences.`;
  }
  static readonly RebuildNoComparison = $localize`The comparison is available once the rebuild has succeeded.`;
  static readonly ClientFiguresTitle = $localize`Client figures`;
  static readonly ClientFiguresFrom = $localize`From`;
  static readonly ClientFiguresTo = $localize`To`;
  static readonly ClientFiguresApply = $localize`Show`;
  static readonly ClientFiguresRangeTooLong = $localize`The period can be at most 366 days.`;
  static readonly ClientFiguresRangeInvalid = $localize`The start date must not be after the end date.`;
  static readonly ClientFiguresColumnCurrency = $localize`Currency`;
  static readonly ClientFiguresGroupRevenue = $localize`Revenue`;
  static readonly ClientFiguresGroupWallet = $localize`Wallet`;
  static readonly ClientFiguresGroupOutstanding = $localize`Outstanding`;
  static readonly ClientFiguresAccrued = $localize`Accrued`;
  static readonly ClientFiguresPaid = $localize`Paid`;
  static readonly ClientFiguresWrittenOff = $localize`Written off`;
  static readonly ClientFiguresPenalty = $localize`Penalties`;
  static readonly ClientFiguresDeposit = $localize`Deposits`;
  static readonly ClientFiguresWithdrawal = $localize`Withdrawals`;
  static readonly ClientFiguresDeferred = $localize`Deferred payments`;
  static readonly ClientFiguresDeferredHint = $localize`Deferred payments dated in the period that are still outstanding today.`;
  static readonly ClientFiguresEmptyState = $localize`No figures for this period.`;
  static readonly ClientFiguresLoadError = $localize`Could not load the figures.`;

  static readonly ClientLimitsTitle = $localize`Limits`;
  static readonly ClientLimitHistoryTitle = $localize`Limit history`;
  static readonly LimitDimensionRentalPoints = $localize`:limit dimension:Rental points`;
  static readonly LimitDimensionUserAccounts = $localize`:limit dimension:User accounts`;
  static readonly LimitDimensionEquipmentUnits = $localize`:limit dimension:Equipment units`;
  static readonly LimitColumnDimension = $localize`:limit column:Limit`;
  static readonly LimitColumnInForce = $localize`:limit column:In force`;
  static readonly LimitColumnSource = $localize`:limit column:Source`;
  static readonly LimitColumnDefault = $localize`:limit column:Default`;
  static readonly LimitColumnUsage = $localize`:limit column:Usage`;
  static readonly LimitColumnChange = $localize`:limit column:Change`;
  static readonly LimitSourceDefault = $localize`:limit source:Default`;
  static readonly LimitSourceOverride = $localize`:limit source:Own`;
  static readonly LimitStandingDefault = $localize`:limit standing:default`;
  static readonly LimitSetAction = $localize`Set limit`;
  static readonly LimitUnlimitedAction = $localize`Make unlimited`;
  static readonly LimitResetAction = $localize`Reset to default`;
  static readonly LimitValueField = $localize`:limit value field:Limit`;
  static readonly LimitValueHint = $localize`0 allows nothing, -1 means unlimited`;
  static readonly LimitReasonOptional = $localize`:limit reason:Reason (optional)`;
  static readonly LimitUnlimitedWarning = $localize`The client will be able to add any number of these records.`;
  static readonly LimitResetWarning = $localize`The client's own value is removed and the installation default applies.`;
  static readonly LimitSaved = $localize`Limit saved`;
  static readonly LimitResetDone = $localize`Limit reset to default`;
  static readonly LimitsLoadError = $localize`Could not load the limits.`;
  static readonly LimitHistoryLoadError = $localize`Could not load the limit history.`;
  static readonly LimitHistoryEmptyState = $localize`No limit changes yet.`;
  static readonly UsageNavLabel = $localize`:nav:Subscription usage`;
  static readonly UsageTitle = $localize`:usage page title:Subscription usage`;
  static readonly UsageHint = $localize`Limits of your business and how much of each is in use.`;
  static readonly UsageLoadError = $localize`Could not load usage.`;
  static readonly ClientExportsNavLabel = $localize`:nav:Data export`;
  static readonly ClientExportsTitle = $localize`:client exports title:Data export`;
  static readonly ClientExportsHint = $localize`An export packs all the data of the business into a password-protected ZIP archive. It is built overnight, then the requester gets one email with the download link and another with the archive password.`;
  static readonly ClientExportRequest = $localize`Request export`;
  static readonly ClientExportRequested = $localize`Export requested. It will be built overnight.`;
  static readonly ClientExportAlreadyRequested = $localize`An export was already requested today. You can request the next one tomorrow.`;
  static readonly ClientExportQueuedHint = $localize`Exports are built overnight, so a new request stays queued for several hours. An email with the download link arrives when it is ready.`;
  static readonly ClientExportsLoadError = $localize`Could not load the exports.`;
  static readonly ClientExportsEmptyState = $localize`No exports yet.`;
  static readonly ClientExportColumnRequestedAt = $localize`Requested`;
  static readonly ClientExportColumnStatus = $localize`Status`;
  static readonly ClientExportColumnRequestedBy = $localize`Requested by`;
  static readonly ClientExportColumnReadyAt = $localize`Ready`;
  static readonly ClientExportColumnExpiresAt = $localize`Available until`;
  static readonly ClientExportColumnSize = $localize`Size`;
  static readonly ClientExportDownload = $localize`Download`;
  static readonly ClientExportStatusQueued = $localize`:export status:Queued`;
  static readonly ClientExportStatusRunning = $localize`:export status:Being built`;
  static readonly ClientExportStatusReady = $localize`:export status:Ready`;
  static readonly ClientExportStatusFailed = $localize`:export status:Failed`;
  static readonly ClientExportStatusExpired = $localize`:export status:Expired`;
  static readonly FileDownloadTitle = $localize`Download file`;
  static readonly FileDownloadFileName = $localize`:download file name:File`;
  static readonly FileDownloadSize = $localize`Size`;
  static readonly FileDownloadExpiresAt = $localize`Link valid until`;
  static readonly FileDownloadPasswordHint = $localize`The archive is protected with a password. The password was sent to you in a separate email and is never shown here.`;
  static readonly FileDownloadAction = $localize`Download`;
  static readonly FileDownloadInProgress = $localize`Downloading...`;
  static readonly FileDownloadUnavailableTitle = $localize`The file cannot be downloaded`;

  static LimitUsageOf(usage: number, limit: number): string {
    return $localize`:limit usage:${usage}:usage: of ${limit}:limit:`;
  }

  static LimitUsageUnlimited(usage: number): string {
    return $localize`:limit usage:${usage}:usage: of ∞`;
  }

  static LimitReachedHint(usage: number, limit: number): string {
    return $localize`:limit reached hint:Limit reached: ${usage}:usage: of ${limit}:limit: in use. Contact the platform to raise it.`;
  }

  static LimitStandingDefaultOf(value: string): string {
    return $localize`:limit standing:default (${value}:value:)`;
  }

  static readonly ClientRestoreOpen = $localize`Restore runbook`;
  static readonly RestoreRunbookTitle = $localize`Restore runbook`;
  static readonly RestoreRunbookHint = $localize`The runbook guides a restore of this client from a nightly backup and records each step. Commands are run on the server console, never from this screen.`;
  static readonly RestoreRunStart = $localize`Start restore`;
  static readonly RestoreRunStartTitle = $localize`Start a restore run`;
  static readonly RestoreBackupName = $localize`Backup file name`;
  static readonly RestoreBackupTakenAt = $localize`Backup taken at`;
  static readonly RestoreIncidentRefOptional = $localize`Incident reference (optional)`;
  static readonly RestoreRunStarted = $localize`Restore run started`;
  static readonly RestoreRunNoActive = $localize`No restore is in progress for this client.`;
  static readonly RestoreRunActiveTitle = $localize`Restore in progress`;
  static readonly RestoreBackupLabel = $localize`Backup`;
  static readonly RestoreIncidentLabel = $localize`Incident`;
  static readonly RestoreStartedAtLabel = $localize`Started`;
  static readonly RestoreStepCopyCommand = $localize`Copy command`;
  static readonly RestoreStepCommandCopied = $localize`Command copied`;
  static readonly RestoreStepOpenScreen = $localize`Open on the client page`;
  static readonly RestoreStepMarkDone = $localize`Mark done`;
  static readonly RestoreStepDoneTitle = $localize`Mark the step done`;
  static readonly RestoreStepNoteOptional = $localize`Note (optional)`;
  static readonly RestoreStepOutputOptional = $localize`Pasted console output (optional)`;
  static readonly RestoreStepMarked = $localize`Step marked done`;
  static readonly RestoreStepDone = $localize`Done`;
  static readonly RestoreStepNote = $localize`Note`;
  static readonly RestoreStepOutput = $localize`Console output`;
  static readonly RestoreKindConsole = $localize`Console`;
  static readonly RestoreKindPlatform = $localize`Platform`;
  static readonly RestoreRunFinish = $localize`Finish run`;
  static readonly RestoreRunFinishTitle = $localize`Finish the restore run`;
  static readonly RestoreOutcomeField = $localize`Outcome`;
  static readonly RestoreRunFinishHint = $localize`Resume the client from its page after the run is finished.`;
  static readonly RestoreRunFinished = $localize`Restore run finished`;
  static readonly RestoreStatusInProgress = $localize`In progress`;
  static readonly RestoreStatusCompleted = $localize`Completed`;
  static readonly RestoreStatusRolledBack = $localize`Rolled back`;
  static readonly RestoreStatusAbandoned = $localize`Abandoned`;
  static readonly RestoreRunsHistoryTitle = $localize`Past runs`;
  static readonly RestoreRunsEmpty = $localize`No finished restore runs yet.`;
  static readonly RestoreRunsLoadError = $localize`Could not load the restore runs.`;
  static readonly UsageRecountsNavLabel = $localize`Usage recounts`;
  static readonly UsageRecountsTitle = $localize`Usage recounts`;
  static readonly UsageRecountsHint = $localize`A recount sets the stored usage of rental points, user accounts and equipment units from the businesses' actual records. It changes no limit and is safe to repeat.`;
  static readonly UsageRecountStarted = $localize`Recount started`;
  static readonly UsageRecountsLoadError = $localize`Could not load the recounts.`;
  static readonly UsageRecountsEmptyState = $localize`No recounts yet.`;
  static readonly UsageRecountRunningHint = $localize`A recount is running. The list updates by itself.`;
  static readonly UsageRecountColumnRequestedAt = $localize`Requested`;
  static readonly UsageRecountColumnRequestedBy = $localize`Requested by`;
  static readonly UsageRecountColumnScope = $localize`Scope`;
  static readonly UsageRecountColumnStatus = $localize`Status`;
  static readonly UsageRecountColumnRecounted = $localize`Recounted`;
  static readonly UsageRecountColumnFailed = $localize`Failed`;
  static readonly UsageRecountColumnPending = $localize`Pending`;
  static readonly UsageRecountScopeAll = $localize`All businesses`;
  static readonly UsageRecountScopeSelected = $localize`Selected businesses`;
  static readonly UsageRecountStatusRunning = $localize`Running`;
  static readonly UsageRecountStatusCompleted = $localize`Completed`;
  static readonly UsageRecountStatusCompletedWithFailures = $localize`Completed with failures`;
  static readonly UsageRecountOutcomePending = $localize`Pending`;
  static readonly UsageRecountOutcomeRecounted = $localize`Recounted`;
  static readonly UsageRecountOutcomeFailed = $localize`Failed`;
  static readonly UsageRecountDetailsTitle = $localize`Usage recount`;
  static readonly UsageRecountDetailsLoadError = $localize`Could not load the recount.`;
  static readonly UsageRecountRunningNotice = $localize`The recount is running. This page updates by itself when it finishes.`;
  static readonly UsageRecountUnknownClientsTitle = $localize`Unknown slugs, not recounted`;
  static readonly UsageRecountOutcomesTitle = $localize`Outcomes per business`;
  static readonly UsageRecountOutcomesEmpty = $localize`No businesses to recount.`;
  static readonly UsageRecountColumnBusiness = $localize`Business`;
  static readonly UsageRecountColumnDimension = $localize`Dimension`;
  static readonly UsageRecountColumnUsage = $localize`Usage, old → new`;
  static readonly UsageRecountColumnCountedAt = $localize`Counted`;
  static readonly ClientUsageRecountStart = $localize`Recount usage`;
  static readonly ClientUsageRecountLast = $localize`Recount:`;
  static readonly ClientUsageRecountOpen = $localize`Open run`;
  static readonly ClientLimitsRefresh = $localize`Refresh limits and recount status`;
  static readonly UsageRecountColumnFailureReason = $localize`Failure reason`;

  static readonly ImpexEntryButton = $localize`Import / export`;
  static readonly ImpexPageTitle = $localize`Equipment types — spreadsheet`;
  static readonly ImpexEquipmentTypesCatalog = $localize`equipment types`;
  static readonly ImpexPointsPageTitle = $localize`Rental points — spreadsheet`;
  static readonly ImpexPointsCatalog = $localize`rental points`;
  static readonly ImpexEquipmentPageTitle = $localize`Equipment — spreadsheet`;
  static readonly ImpexEquipmentCatalog = $localize`equipment`;
  static readonly ImpexCustomersPageTitle = $localize`Customers — spreadsheet`;
  static readonly ImpexCustomersCatalog = $localize`customers`;
  static readonly ImpexTariffsPageTitle = $localize`Tariffs — spreadsheet`;
  static readonly ImpexTariffsCatalog = $localize`tariffs`;
  static readonly ImpexExistingTariffsTitle = $localize`Active tariffs that are not in the file`;
  static readonly ImpexExistingTariffsKeep = $localize`Keep them active`;
  static readonly ImpexExistingTariffsDeactivate = $localize`Deactivate them`;
  static readonly ImpexColCountry = $localize`Country`;
  static readonly ImpexColCity = $localize`City`;
  static readonly ImpexColStreet = $localize`Street`;
  static readonly ImpexColTimeZone = $localize`Time zone`;
  static readonly ImpexColPrimaryPhone = $localize`Primary phone`;
  static readonly ImpexColAdditionalPhone = $localize`Additional phone`;
  static readonly ImpexColTypeSlug = $localize`Type slug`;
  static readonly ImpexColConditionSlug = $localize`Condition slug`;
  static readonly ImpexColPointSlug = $localize`Rental point slug`;
  static readonly ImpexGetFileTitle = $localize`Get a file`;
  static readonly ImpexGetFileHint = $localize`Start from the template, or export the current catalog to edit it.`;
  static readonly ImpexDownloadTemplate = $localize`Download template`;
  static readonly ImpexDownloadExport = $localize`Export catalog`;
  static readonly ImpexUploadTitle = $localize`Upload a file`;
  static readonly ImpexStepsHint = $localize`First check the file. If the check is clean, load the same file into the catalog.`;
  static readonly ImpexDropHint = $localize`Drop an .xlsx file here or`;
  static readonly ImpexChooseFile = $localize`Choose file`;
  static readonly ImpexReplaceFile = $localize`Replace`;
  static readonly ImpexRemoveFile = $localize`Remove file`;
  static readonly ImpexCheck = $localize`Check file`;
  static readonly ImpexChecking = $localize`Checking the file…`;
  static readonly ImpexLoad = $localize`Load into catalog`;
  static readonly ImpexLoading = $localize`Loading into the catalog…`;
  static readonly ImpexLoadDisabledHint = $localize`Check this file first. Load is available after a clean check.`;
  static readonly ImpexConfirmTitle = $localize`Load into catalog?`;
  static readonly ImpexConfirmOk = $localize`Load`;
  static readonly ImpexCheckResultTitle = $localize`Check result`;
  static readonly ImpexLoadResultTitle = $localize`Load result`;
  static readonly ImpexTotalRows = $localize`Rows`;
  static readonly ImpexTotalNew = $localize`New`;
  static readonly ImpexTotalChanged = $localize`Changed`;
  static readonly ImpexTotalUnchanged = $localize`Unchanged`;
  static readonly ImpexTotalRemoved = $localize`:catalog import outcome|:Deactivated`;
  static readonly ImpexTotalErrors = $localize`Errors`;
  static readonly ImpexColRow = $localize`Row`;
  static readonly ImpexColAction = $localize`Action`;
  static readonly ImpexColKey = $localize`Key`;
  static readonly ImpexColChanges = $localize`Changes`;
  static readonly ImpexColCell = $localize`Cell`;
  static readonly ImpexColColumn = $localize`Column`;
  static readonly ImpexColProblem = $localize`Problem`;
  static readonly ImpexEmptyValue = $localize`(empty)`;
  static readonly ImpexShowUnchanged = $localize`Show unchanged rows`;
  static readonly ImpexErrorsHelp = $localize`Fix these cells in your file, save it and check it again.`;
  static readonly ImpexCopyCell = $localize`Copy cell address`;
  static readonly ImpexCellCopied = $localize`Cell address copied`;
  static readonly ImpexNoChanges = $localize`The file matches the catalog. Nothing to change.`;
  static readonly ImpexTryAgain = $localize`Try again`;
  static readonly ImpexDismiss = $localize`Dismiss`;
  static readonly ImpexBannerCleanNone = $localize`The file is valid and matches the catalog. Nothing to load.`;
  static readonly ImpexBannerInvalidAfterLoad = $localize`The catalog changed since the check. Fix the rows below and check again.`;
  static readonly ImpexBannerBusy = $localize`Another import is running. Try again in a minute.`;
  static readonly ImpexActionNew = $localize`New`;
  static readonly ImpexActionChanged = $localize`Changed`;
  static readonly ImpexActionUnchanged = $localize`Unchanged`;
  static readonly ImpexActionRemoved = $localize`:catalog import outcome|:Deactivated`;

  static impexSizeLimit(maxSize: string): string {
    return $localize`.xlsx, up to ${maxSize}:maxSize:`;
  }

  static impexConfirmBody(created: number, updated: number): string {
    return $localize`${created}:created: new, ${updated}:updated: changed. This changes the live catalog.`;
  }

  static impexConfirmBodyWithRemoved(created: number, updated: number, removed: number): string {
    return $localize`${created}:created: new, ${updated}:updated: changed, ${removed}:removed: deactivated. This changes the live catalog.`;
  }

  static impexTabChanges(count: number): string {
    return $localize`Changes (${count}:count:)`;
  }

  static impexTabErrors(count: number): string {
    return $localize`Errors (${count}:count:)`;
  }

  static impexBannerClean(changes: number): string {
    return $localize`The file is valid. ${changes}:changes: rows will change. Review the changes, then load the file.`;
  }

  static impexBannerInvalid(count: number): string {
    return $localize`${count}:count: cells need fixing. Nothing was changed.`;
  }

  static impexBannerCommitted(created: number, updated: number): string {
    return $localize`Catalog updated: ${created}:created: new, ${updated}:updated: changed.`;
  }

  static impexWrongCatalog(catalog: string): string {
    return $localize`This file is for a different catalog. Download the ${catalog}:catalog: template and use it instead.`;
  }
  static readonly CatalogTransfersNavLabel = $localize`Catalog transfers`;
  static readonly CatalogTransfersHint = $localize`Every template download, export, trial check and load of a catalog spreadsheet by every business, newest first. A new entry appears a few seconds after the transfer.`;
  static readonly CatalogTransfersLoadError = $localize`Could not load the catalog transfer history.`;
  static readonly CatalogTransfersEmptyState = $localize`No catalog transfers match the filters.`;
  static readonly CatalogTransferFilterBusiness = $localize`Business slug`;
  static readonly CatalogTransferFilterAll = $localize`All`;
  static readonly CatalogTransferResetFilters = $localize`Reset filters`;
  static readonly CatalogTransferColumnTime = $localize`Time`;
  static readonly CatalogTransferColumnBusiness = $localize`Business`;
  static readonly CatalogTransferColumnCatalog = $localize`Catalog`;
  static readonly CatalogTransferColumnAction = $localize`Action`;
  static readonly CatalogTransferColumnOutcome = $localize`Outcome`;
  static readonly CatalogTransferColumnCounts = $localize`Rows`;
  static readonly CatalogTransferColumnReason = $localize`Reason`;
  static readonly CatalogTransferColumnSize = $localize`Size`;
  static readonly CatalogTransferColumnDuration = $localize`Duration`;
  static readonly CatalogTransferColumnUser = $localize`User`;
  static readonly CatalogTransferActionTemplate = $localize`Template`;
  static readonly CatalogTransferActionExport = $localize`Export`;
  static readonly CatalogTransferActionDryRun = $localize`Trial check`;
  static readonly CatalogTransferActionCommit = $localize`Load`;
  static readonly CatalogTransferOutcomeSucceeded = $localize`Succeeded`;
  static readonly CatalogTransferOutcomeRefused = $localize`Refused`;
  static readonly CatalogTransferOutcomeFailed = $localize`Failed`;
  static readonly CatalogTransferCountCreated = $localize`Created`;
  static readonly CatalogTransferCountUpdated = $localize`Updated`;
  static readonly CatalogTransferCountUnchanged = $localize`Unchanged`;
  static readonly CatalogTransferCountDeactivated = $localize`Deactivated`;
  static readonly CatalogTransferCountRowsWithErrors = $localize`Rows with errors`;
  static readonly CatalogTransferCountExportedRows = $localize`Exported rows`;
  static readonly CatalogTransferPurgeButton = $localize`Remove old entries`;
  static readonly CatalogTransferPurgeTitle = $localize`Remove old catalog transfer entries`;
  static readonly CatalogTransferPurgeHint = $localize`Removes the entries of every business that occurred before the chosen date. This cannot be undone.`;
  static readonly CatalogTransferPurgeBefore = $localize`Remove entries before`;
  static readonly CatalogTransferPurgeConfirm = $localize`I understand that removed entries cannot be restored`;
  static readonly CatalogTransferPurgeSubmit = $localize`Remove`;

  static catalogTransfersPurged(count: number): string {
    return $localize`Removed ${count}:count: entries.`;
  }

  static fileSizeBytes(value: string): string {
    return $localize`${value}:value: B`;
  }

  static fileSizeKilobytes(value: string): string {
    return $localize`${value}:value: KB`;
  }

  static fileSizeMegabytes(value: string): string {
    return $localize`${value}:value: MB`;
  }

  static durationSeconds(seconds: string): string {
    return $localize`${seconds}:seconds: s`;
  }
}
