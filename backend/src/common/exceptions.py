import logging

from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import exception_handler as drf_exception_handler


logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    response = drf_exception_handler(exc, context)

    if response is None:
        logger.exception(
            "Unhandled API exception",
            exc_info=exc,
        )

        return Response(
            {
                "success": False,
                "message": "An unexpected server error occurred.",
                "errors": None,
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    if isinstance(exc, ValidationError):
        message = "Validation failed."
        errors = response.data

    elif response.status_code == status.HTTP_401_UNAUTHORIZED:
        message = "Authentication is required."
        errors = response.data

    elif response.status_code == status.HTTP_403_FORBIDDEN:
        message = "You do not have permission to perform this action."
        errors = response.data

    elif response.status_code == status.HTTP_404_NOT_FOUND:
        message = "The requested resource was not found."
        errors = response.data

    else:
        message = "The request could not be completed."
        errors = response.data

    response.data = {
        "success": False,
        "message": message,
        "errors": errors,
    }

    return response
