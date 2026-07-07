package com.nexushr.enums;

/**
 * Fixed set of roles supported by the platform.
 * Backed 1:1 by rows in the ROLE table (see V2__seed_roles.sql) so that
 * both the DB and the application code agree on the canonical role names.
 */
public enum RoleName {
    ROLE_ADMIN,
    ROLE_HR,
    ROLE_MANAGER,
    ROLE_EMPLOYEE
}
