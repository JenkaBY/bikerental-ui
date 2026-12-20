import { Injectable } from '@angular/core';
import { ApiError, FieldError, NETWORK_ERROR_CODE } from './api-error.model';
import { ErrorCode, isClientDefectCode } from './error-code';
import {
  catalogFileLimitReachedMessage,
  ErrorMessageCatalog,
  MessageTemplate,
  ErrorMessages,
} from './error-messages';

export function resolveErrorMessage(error: ApiError): string {
  const message = resolveBaseMessage(error);
  return isClientDefectCode(error.code) && error.traceId
    ? ErrorMessages.withReference(message, error.traceId)
    : message;
}

export function resolveCatalogFileErrorMessage(error: ApiError): string {
  if (error.code === NETWORK_ERROR_CODE) return ErrorMessages.network;
  if (error.code === ErrorCode.SUBSCRIPTIONS_LIMIT_REACHED) {
    return catalogFileLimitReachedMessage(error.params);
  }
  return ErrorMessageCatalog[error.code]
    ? resolveErrorMessage(error)
    : ErrorMessages.catalogFileFailed;
}

export function resolveCatalogCellErrorMessage(
  code: string,
  params: Record<string, unknown>,
): string {
  const template = ErrorMessageCatalog[code];
  return template ? render(template, params) : ErrorMessages.catalogCellUnknown;
}

export function resolvePointFilterErrorMessage(
  error: ApiError,
  pointFilterActive: boolean,
): string {
  return pointFilterActive && error.status === 404
    ? ErrorMessages.pointFilterNotFound
    : resolveErrorMessage(error);
}

function resolveBaseMessage(error: ApiError): string {
  if (error.code === NETWORK_ERROR_CODE) return ErrorMessages.network;

  const generalFieldError = error.fieldErrors.find((f) => !f.field && ErrorMessageCatalog[f.code]);
  if (generalFieldError) return resolveFieldErrorMessage(generalFieldError);

  const template = ErrorMessageCatalog[error.code];
  if (template) return render(template, error.params);

  return ErrorMessages.statusFallbacks[error.status] ?? ErrorMessages.generic;
}

export function resolveFieldErrorMessage(field: FieldError): string {
  if (field.message) return field.message;

  const template = ErrorMessageCatalog[field.code];
  if (template) return render(template, field.params ?? {});

  return ErrorMessages.generic;
}

@Injectable({ providedIn: 'root' })
export class ErrorMessageResolver {
  resolve(error: ApiError): string {
    return resolveErrorMessage(error);
  }

  resolveCatalogFile(error: ApiError): string {
    return resolveCatalogFileErrorMessage(error);
  }

  resolveCatalogCell(code: string, params: Record<string, unknown>): string {
    return resolveCatalogCellErrorMessage(code, params);
  }

  resolveCode(code: string): string {
    const template = ErrorMessageCatalog[code];
    return template ? render(template, {}) : code;
  }

  resolveField(field: FieldError): string {
    return resolveFieldErrorMessage(field);
  }
}

function render(template: MessageTemplate, params: Record<string, unknown>): string {
  return typeof template === 'function' ? template(params) : template;
}
