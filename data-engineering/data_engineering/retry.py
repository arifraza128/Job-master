"""Small bounded retry helper for transient source errors."""
import random
import time


def retry(operation, *, attempts=3, base_delay=0.25, max_delay=4.0,
          retry_on=(TimeoutError, ConnectionError), sleeper=time.sleep, random_fn=random.random):
    if attempts < 1:
        raise ValueError("attempts must be at least 1")
    for attempt in range(attempts):
        try:
            return operation()
        except retry_on:
            if attempt == attempts - 1:
                raise
            delay = min(max_delay, base_delay * (2 ** attempt))
            sleeper(delay * (0.5 + random_fn()))
