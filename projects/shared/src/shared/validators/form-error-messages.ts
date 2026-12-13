export class FormErrorMessages {
  static readonly required = $localize`This field is required`;
  static readonly limitValueInvalid = $localize`The limit must be a whole number of 0 or more`;
  static readonly restoreBackupNameInvalid = $localize`Use up to 255 letters, numbers, dots, hyphens or underscores, starting with a letter or number`;
  static readonly restoreIncidentRefMaxLength = $localize`Maximum 100 characters`;
  static readonly restoreNoteMaxLength = $localize`Maximum 500 characters`;
  static readonly restoreOutputMaxLength = $localize`Maximum 20000 characters`;
  static readonly clientStatusReasonTooLong = $localize`The reason must be at most 500 characters`;
  static readonly geoCityNameInvalid = $localize`Enter 1 to 100 characters with at least one letter`;
  static readonly streetMaxLength = $localize`Maximum 255 characters`;
  static readonly slugRequired = $localize`Slug is required`;
  static readonly slugPattern = $localize`Only uppercase letters, numbers, hyphens and underscores`;
  static readonly businessSlugPattern = $localize`Use up to 50 lowercase letters, numbers, hyphens or underscores`;
  static readonly slugMaxLength = $localize`Maximum 50 characters`;
  static readonly nameRequired = $localize`Name is required`;
  static readonly consecutiveSpaces = $localize`Use no more than one space in a row`;
  static readonly legalNameMaxLength = $localize`Maximum 300 characters`;
  static readonly emailMaxLength = $localize`Maximum 255 characters`;
  static readonly phoneMaxLength = $localize`Maximum 20 characters`;
  static readonly currencyPattern = $localize`Enter a three-letter currency code, e.g. EUR, USD, BYN`;
  static readonly businessLocationRequired = $localize`Choose the country and city of the business`;
  // Common equipment-related messages
  static readonly conditionIsRequired = $localize`Condition is required`;
  static readonly pointRequired = $localize`Rental point is required`;
  static readonly serialNumberRequired = $localize`Serial number is required`;
  static readonly serialNumberMaxLength = $localize`Maximum 50 characters`;
  static readonly nameMaxLength = $localize`Maximum 200 characters`;
  static readonly pricingTypeRequired = $localize`Pricing type is required`;
  static readonly validFromRequired = $localize`Valid from date is required`;
  static readonly mustBePositive = $localize`Value must be greater than zero`;
  static readonly mustBeNonNegative = $localize`Value must be zero or greater`;
  static readonly mustBeAtLeastOne = $localize`Value must be at least 1`;
  static readonly minimumExceedsFirstHour = $localize`Cannot exceed first hour price`;
  static readonly phoneRequired = $localize`Phone is required`;
  static readonly phonePattern = $localize`Enter a valid phone number`;
  static readonly firstNameRequired = $localize`First name is required`;
  static readonly lastNameRequired = $localize`Last name is required`;
  static readonly emailInvalid = $localize`Enter a valid email address`;
  static readonly birthDateFuture = $localize`Birth date must be in the past`;
  static readonly withdrawAmountExceedsAvailable = $localize`Amount exceeds available balance`;
  static readonly maxDecimalPlaces = $localize`Maximum 2 decimal places allowed`;
  static readonly amountRequired = $localize`Amount is required`;
  static readonly amountPositive = $localize`Amount must be greater than zero`;
  static readonly amountExceedsAvailable = $localize`Amount exceeds the available amount`;
  static readonly amountMaxTwoDecimals = $localize`Maximum 2 decimal places allowed`;
  static readonly countedRequired = $localize`Counted amount is required`;
  static readonly countedNotNegative = $localize`Counted amount cannot be negative`;
  static readonly settlementDateRequired = $localize`Settlement date is required`;
  static readonly settlementDateFuture = $localize`Settlement date cannot be in the future`;
  static readonly periodRequired = $localize`Select both the start and the end of the period`;
  static readonly periodOrder = $localize`The end of the period cannot be before its start`;
  static readonly periodTooLong = $localize`The period may not exceed 366 days`;
  // Password change
  static readonly passwordRequired = $localize`Password is required`;
  static readonly passwordLength = $localize`Must be between 8 and 20 characters`;
  static readonly passwordComposition = $localize`Must contain at least one letter and one digit`;
  static readonly passwordsMismatch = $localize`Passwords do not match`;
  static readonly atLeastOneRoleRequired = $localize`At least one role is required`;
  static usageRecountTooManySlugs(max: number): string {
    return $localize`Name at most ${max}:max: businesses`;
  }
}
