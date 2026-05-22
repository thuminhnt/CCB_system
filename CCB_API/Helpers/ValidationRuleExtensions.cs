using FluentValidation;

namespace CCB_API.Helpers;

public static class ValidationRuleExtensions
{
    public static IRuleBuilderOptions<T, TProperty> WithMessageKey<T, TProperty>(
        this IRuleBuilderOptions<T, TProperty> rule,
        string messageKey) =>
        rule.WithErrorCode(messageKey).WithMessage(messageKey);
}
