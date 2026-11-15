namespace PrexamsLebanon.Application.Common;

public abstract class AppException(string message) : Exception(message);

public sealed class NotFoundException(string message = "Resource not found.") : AppException(message);
public sealed class ValidationException(string message) : AppException(message);
public sealed class ConflictException(string message) : AppException(message);
public sealed class ForbiddenException(string message = "You do not have permission to perform this action.") : AppException(message);
public sealed class UnauthorizedException(string message = "Authentication failed.") : AppException(message);
