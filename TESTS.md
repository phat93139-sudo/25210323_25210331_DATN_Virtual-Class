> Kết quả chạy ngày 15/11/2026: 128/129 đạt, 1 ERROR tại ca ngày học cố định. Ca này cũng lỗi trên bản trước đổi tên; chi tiết xem README và test-results.log.

## Danh sách đủ 129 test

### SQL — 66 test

| STT | Test | Vị trí khai báo | Kết quả |
|---|---|---|---|
| 1 | `SqlChecks.test_schema_and_seed` | [dòng 43](tests/test_sql.py#L43) | PASS |
| 2 | `SqlChecks.test_grade_calculation` | [dòng 61](tests/test_sql.py#L61) | PASS |
| 3 | `SqlChecks.test_demo_password_hashes` | [dòng 78](tests/test_sql.py#L78) | PASS |
| 4 | `SqlChecks.test_cancel_and_reactivate` | [dòng 99](tests/test_sql.py#L99) | PASS |
| 5 | `SqlChecks.test_inclusive_dates` | [dòng 121](tests/test_sql.py#L121) | PASS |
| 6 | `SqlChecks.test_adjacent_times_and_nonoverlapping_dates` | [dòng 132](tests/test_sql.py#L132) | PASS |
| 7 | `SqlChecks.test_same_date_without_actual_matching_weekday` | [dòng 147](tests/test_sql.py#L147) | ERROR (ngày học cố định) |
| 8 | `SqlChecks.test_delete_unreferenced` | [dòng 155](tests/test_sql.py#L155) | PASS |
| 9 | `SqlChecks.test_account_profile_transaction_rollback` | [dòng 159](tests/test_sql.py#L159) | PASS |
| 10 | `SqlChecks.test_competing_final_seat` | [dòng 177](tests/test_sql.py#L177) | PASS |
| 11 | `SqlChecks.test_closed_semester` | [dòng 235](tests/test_sql.py#L235) | PASS |
| 12 | `SqlChecks.test_expired_window` | [dòng 236](tests/test_sql.py#L236) | PASS |
| 13 | `SqlChecks.test_future_window` | [dòng 244](tests/test_sql.py#L244) | PASS |
| 14 | `SqlChecks.test_duplicate_registration` | [dòng 252](tests/test_sql.py#L252) | PASS |
| 15 | `SqlChecks.test_full_class` | [dòng 258](tests/test_sql.py#L258) | PASS |
| 16 | `SqlChecks.test_capacity_decrease` | [dòng 259](tests/test_sql.py#L259) | PASS |
| 17 | `SqlChecks.test_cancel_graded` | [dòng 265](tests/test_sql.py#L265) | PASS |
| 18 | `SqlChecks.test_cancel_closed` | [dòng 271](tests/test_sql.py#L271) | PASS |
| 19 | `SqlChecks.test_inactive_student` | [dòng 277](tests/test_sql.py#L277) | PASS |
| 20 | `SqlChecks.test_locked_student` | [dòng 283](tests/test_sql.py#L283) | PASS |
| 21 | `SqlChecks.test_class_without_schedule` | [dòng 289](tests/test_sql.py#L289) | PASS |
| 22 | `SqlChecks.test_new_cancelled_registration` | [dòng 295](tests/test_sql.py#L295) | PASS |
| 23 | `SqlChecks.test_registration_identity` | [dòng 303](tests/test_sql.py#L303) | PASS |
| 24 | `SqlChecks.test_registration_date` | [dòng 309](tests/test_sql.py#L309) | PASS |
| 25 | `SqlChecks.test_delete_registration` | [dòng 315](tests/test_sql.py#L315) | PASS |
| 26 | `SqlChecks.test_delete_grade` | [dòng 321](tests/test_sql.py#L321) | PASS |
| 27 | `SqlChecks.test_duplicate_grade` | [dòng 322](tests/test_sql.py#L322) | PASS |
| 28 | `SqlChecks.test_grade_below_zero` | [dòng 328](tests/test_sql.py#L328) | PASS |
| 29 | `SqlChecks.test_grade_above_ten` | [dòng 334](tests/test_sql.py#L334) | PASS |
| 30 | `SqlChecks.test_grade_nonnumeric` | [dòng 340](tests/test_sql.py#L340) | PASS |
| 31 | `SqlChecks.test_grade_cancelled` | [dòng 346](tests/test_sql.py#L346) | PASS |
| 32 | `SqlChecks.test_grade_insert_deadline` | [dòng 352](tests/test_sql.py#L352) | PASS |
| 33 | `SqlChecks.test_grade_update_deadline` | [dòng 358](tests/test_sql.py#L358) | PASS |
| 34 | `SqlChecks.test_grade_registration` | [dòng 364](tests/test_sql.py#L364) | PASS |
| 35 | `SqlChecks.test_account_role` | [dòng 370](tests/test_sql.py#L370) | PASS |
| 36 | `SqlChecks.test_profile_role` | [dòng 376](tests/test_sql.py#L376) | PASS |
| 37 | `SqlChecks.test_inactive_teacher` | [dòng 382](tests/test_sql.py#L382) | PASS |
| 38 | `SqlChecks.test_locked_teacher` | [dòng 388](tests/test_sql.py#L388) | PASS |
| 39 | `SqlChecks.test_delete_referenced_user` | [dòng 394](tests/test_sql.py#L394) | PASS |
| 40 | `SqlChecks.test_delete_referenced_student` | [dòng 400](tests/test_sql.py#L400) | PASS |
| 41 | `SqlChecks.test_delete_referenced_subject` | [dòng 406](tests/test_sql.py#L406) | PASS |
| 42 | `SqlChecks.test_delete_referenced_class` | [dòng 412](tests/test_sql.py#L412) | PASS |
| 43 | `SqlChecks.test_missing_fk` | [dòng 418](tests/test_sql.py#L418) | PASS |
| 44 | `SqlChecks.test_room_insert` | [dòng 424](tests/test_sql.py#L424) | PASS |
| 45 | `SqlChecks.test_room_update` | [dòng 425](tests/test_sql.py#L425) | PASS |
| 46 | `SqlChecks.test_teacher_insert` | [dòng 431](tests/test_sql.py#L431) | PASS |
| 47 | `SqlChecks.test_teacher_update` | [dòng 437](tests/test_sql.py#L437) | PASS |
| 48 | `SqlChecks.test_teacher_reassign` | [dòng 446](tests/test_sql.py#L446) | PASS |
| 49 | `SqlChecks.test_student_registration_collision` | [dòng 452](tests/test_sql.py#L452) | PASS |
| 50 | `SqlChecks.test_student_schedule_update` | [dòng 460](tests/test_sql.py#L460) | PASS |
| 51 | `SqlChecks.test_student_schedule_insert` | [dòng 466](tests/test_sql.py#L466) | PASS |
| 52 | `SqlChecks.test_schedule_outside_semester` | [dòng 472](tests/test_sql.py#L472) | PASS |
| 53 | `SqlChecks.test_semester_shrink` | [dòng 478](tests/test_sql.py#L478) | PASS |
| 54 | `SqlChecks.test_class_change_semester` | [dòng 484](tests/test_sql.py#L484) | PASS |
| 55 | `SqlChecks.test_delete_last_schedule` | [dòng 492](tests/test_sql.py#L492) | PASS |
| 56 | `SqlChecks.test_move_last_schedule` | [dòng 498](tests/test_sql.py#L498) | PASS |
| 57 | `SqlChecks.test_invalid_date` | [dòng 504](tests/test_sql.py#L504) | PASS |
| 58 | `SqlChecks.test_invalid_clock` | [dòng 510](tests/test_sql.py#L510) | PASS |
| 59 | `SqlChecks.test_invalid_weekday` | [dòng 516](tests/test_sql.py#L516) | PASS |
| 60 | `SqlChecks.test_empty_semester_name` | [dòng 522](tests/test_sql.py#L522) | PASS |
| 61 | `SqlChecks.test_empty_school_year` | [dòng 523](tests/test_sql.py#L523) | PASS |
| 62 | `SqlChecks.test_invalid_account_status` | [dòng 524](tests/test_sql.py#L524) | PASS |
| 63 | `SqlChecks.test_zero_credits` | [dòng 530](tests/test_sql.py#L530) | PASS |
| 64 | `SqlChecks.test_reactivate_closed` | [dòng 531](tests/test_sql.py#L531) | PASS |
| 65 | `SqlChecks.test_reactivate_full` | [dòng 540](tests/test_sql.py#L540) | PASS |
| 66 | `SqlChecks.test_reactivate_collision` | [dòng 549](tests/test_sql.py#L549) | PASS |

### API — tài khoản, phân quyền và sinh viên — 16 test

| STT | Test | Vị trí khai báo | Kết quả |
|---|---|---|---|
| 67 | `IntegrationTests.test_protected_endpoints` | [dòng 54](tests/test_integration.py#L54) | PASS |
| 68 | `IntegrationTests.test_login_profiles_and_statistics` | [dòng 68](tests/test_integration.py#L68) | PASS |
| 69 | `IntegrationTests.test_bad_password` | [dòng 81](tests/test_integration.py#L81) | PASS |
| 70 | `IntegrationTests.test_demo_login_roles_and_database_isolation` | [dòng 89](tests/test_integration.py#L89) | PASS |
| 71 | `IntegrationTests.test_password_change_does_not_revoke_other_database_session` | [dòng 130](tests/test_integration.py#L130) | PASS |
| 72 | `IntegrationTests.test_shared_demo_credentials_cannot_be_changed_or_locked` | [dòng 152](tests/test_integration.py#L152) | PASS |
| 73 | `IntegrationTests.test_locked_account_invalidates_session` | [dòng 179](tests/test_integration.py#L179) | PASS |
| 74 | `IntegrationTests.test_logout_revokes_token` | [dòng 195](tests/test_integration.py#L195) | PASS |
| 75 | `IntegrationTests.test_password_change` | [dòng 204](tests/test_integration.py#L204) | PASS |
| 76 | `IntegrationTests.test_student_scope` | [dòng 228](tests/test_integration.py#L228) | PASS |
| 77 | `IntegrationTests.test_teacher_class_schedule_scope` | [dòng 241](tests/test_integration.py#L241) | PASS |
| 78 | `IntegrationTests.test_student_create_update_delete` | [dòng 250](tests/test_integration.py#L250) | PASS |
| 79 | `IntegrationTests.test_atomic_account_profile_failure` | [dòng 275](tests/test_integration.py#L275) | PASS |
| 80 | `IntegrationTests.test_duplicate_username` | [dòng 294](tests/test_integration.py#L294) | PASS |
| 81 | `IntegrationTests.test_delete_referenced_student` | [dòng 311](tests/test_integration.py#L311) | PASS |
| 82 | `IntegrationTests.test_invalid_input` | [dòng 320](tests/test_integration.py#L320) | PASS |

### API — môn học — 10 test

| STT | Test | Vị trí khai báo | Kết quả |
|---|---|---|---|
| 83 | `IntegrationTests.test_courses_require_authentication` | [dòng 334](tests/test_integration.py#L334) | PASS |
| 84 | `IntegrationTests.test_courses_student_teacher_read_only` | [dòng 376](tests/test_integration.py#L376) | PASS |
| 85 | `IntegrationTests.test_course_admin_create_read_update_delete` | [dòng 430](tests/test_integration.py#L430) | PASS |
| 86 | `IntegrationTests.test_course_create_trims_names_and_has_no_credit_ceiling` | [dòng 499](tests/test_integration.py#L499) | PASS |
| 87 | `IntegrationTests.test_course_duplicate_id_and_write_recovery` | [dòng 532](tests/test_integration.py#L532) | PASS |
| 88 | `IntegrationTests.test_course_missing_id_returns_404` | [dòng 587](tests/test_integration.py#L587) | PASS |
| 89 | `IntegrationTests.test_course_string_primary_keys_are_not_coerced` | [dòng 605](tests/test_integration.py#L605) | PASS |
| 90 | `IntegrationTests.test_course_create_invalid_input` | [dòng 656](tests/test_integration.py#L656) | PASS |
| 91 | `IntegrationTests.test_course_update_invalid_input_preserves_data` | [dòng 714](tests/test_integration.py#L714) | PASS |
| 92 | `IntegrationTests.test_course_delete_referenced_course_and_write_recovery` | [dòng 762](tests/test_integration.py#L762) | PASS |

### API — giảng viên — 10 test

| STT | Test | Vị trí khai báo | Kết quả |
|---|---|---|---|
| 93 | `IntegrationTests.test_teacher_write_permissions` | [dòng 913](tests/test_integration.py#L913) | PASS |
| 94 | `IntegrationTests.test_teacher_read_permissions` | [dòng 945](tests/test_integration.py#L945) | PASS |
| 95 | `IntegrationTests.test_teacher_create_account_password_and_login` | [dòng 997](tests/test_integration.py#L997) | PASS |
| 96 | `IntegrationTests.test_teacher_create_conflicts_are_atomic_and_recover` | [dòng 1065](tests/test_integration.py#L1065) | PASS |
| 97 | `IntegrationTests.test_teacher_partial_update_and_email_sync` | [dòng 1151](tests/test_integration.py#L1151) | PASS |
| 98 | `IntegrationTests.test_teacher_duplicate_email_update_rolls_back_and_recovers` | [dòng 1237](tests/test_integration.py#L1237) | PASS |
| 99 | `IntegrationTests.test_teacher_invalid_updates_preserve_profile_and_account` | [dòng 1300](tests/test_integration.py#L1300) | PASS |
| 100 | `IntegrationTests.test_teacher_missing_profile_returns_404` | [dòng 1334](tests/test_integration.py#L1334) | PASS |
| 101 | `IntegrationTests.test_teacher_delete_unreferenced_profile_keeps_account` | [dòng 1354](tests/test_integration.py#L1354) | PASS |
| 102 | `IntegrationTests.test_teacher_delete_referenced_profile_is_restricted` | [dòng 1410](tests/test_integration.py#L1410) | PASS |

### API — học kỳ và lớp học phần — 15 test

| STT | Test | Vị trí khai báo | Kết quả |
|---|---|---|---|
| 103 | `IntegrationTests.test_p10_academic_authentication_and_write_permissions` | [dòng 1580](tests/test_integration.py#L1580) | PASS |
| 104 | `IntegrationTests.test_p10_semester_crud_defaults_partial_update_and_sql_format` | [dòng 1635](tests/test_integration.py#L1635) | PASS |
| 105 | `IntegrationTests.test_p10_semester_validation_create_and_update` | [dòng 1741](tests/test_integration.py#L1741) | PASS |
| 106 | `IntegrationTests.test_p10_semester_check_constraints_and_equal_boundaries` | [dòng 1824](tests/test_integration.py#L1824) | PASS |
| 107 | `IntegrationTests.test_p10_semester_duplicate_missing_and_exact_string_ids` | [dòng 1892](tests/test_integration.py#L1892) | PASS |
| 108 | `IntegrationTests.test_p10_semester_reference_and_schedule_range_rollback` | [dòng 1952](tests/test_integration.py#L1952) | PASS |
| 109 | `IntegrationTests.test_p10_class_crud_defaults_partial_update_and_exact_ids` | [dòng 1995](tests/test_integration.py#L1995) | PASS |
| 110 | `IntegrationTests.test_p10_class_validation_create_and_update` | [dòng 2102](tests/test_integration.py#L2102) | PASS |
| 111 | `IntegrationTests.test_p10_class_fk_duplicate_missing_and_write_recovery` | [dòng 2164](tests/test_integration.py#L2164) | PASS |
| 112 | `IntegrationTests.test_p10_class_assignment_requires_eligible_teacher` | [dòng 2236](tests/test_integration.py#L2236) | PASS |
| 113 | `IntegrationTests.test_p10_class_filters_preserve_teacher_scope` | [dòng 2304](tests/test_integration.py#L2304) | PASS |
| 114 | `IntegrationTests.test_p10_class_capacity_rollback_and_exact_active_count` | [dòng 2389](tests/test_integration.py#L2389) | PASS |
| 115 | `IntegrationTests.test_p10_class_teacher_conflict_and_semester_range_rollback` | [dòng 2436](tests/test_integration.py#L2436) | PASS |
| 116 | `IntegrationTests.test_p10_class_delete_with_schedule_only_is_restricted` | [dòng 2528](tests/test_integration.py#L2528) | PASS |
| 117 | `IntegrationTests.test_p10_class_delete_with_registration_only_is_restricted` | [dòng 2564](tests/test_integration.py#L2564) | PASS |

### API — đăng ký, điểm, lịch và hạ tầng — 10 test

| STT | Test | Vị trí khai báo | Kết quả |
|---|---|---|---|
| 118 | `IntegrationTests.test_register_cancel_reactivate` | [dòng 2648](tests/test_integration.py#L2648) | PASS |
| 119 | `IntegrationTests.test_full_class_and_grade_cancellation` | [dòng 2669](tests/test_integration.py#L2669) | PASS |
| 120 | `IntegrationTests.test_registration_ownership` | [dòng 2685](tests/test_integration.py#L2685) | PASS |
| 121 | `IntegrationTests.test_teacher_grade_permissions` | [dòng 2701](tests/test_integration.py#L2701) | PASS |
| 122 | `IntegrationTests.test_grade_creation` | [dòng 2727](tests/test_integration.py#L2727) | PASS |
| 123 | `IntegrationTests.test_grade_deadline_independent_of_registration_state` | [dòng 2758](tests/test_integration.py#L2758) | PASS |
| 124 | `IntegrationTests.test_schedule_contract` | [dòng 2786](tests/test_integration.py#L2786) | PASS |
| 125 | `IntegrationTests.test_class_capacity_error` | [dòng 2801](tests/test_integration.py#L2801) | PASS |
| 126 | `IntegrationTests.test_connection_pragmas` | [dòng 2807](tests/test_integration.py#L2807) | PASS |
| 127 | `IntegrationTests.test_static_frontend` | [dòng 2812](tests/test_integration.py#L2812) | PASS |

### Migration — 2 test

| STT | Test | Vị trí khai báo | Kết quả |
|---|---|---|---|
| 128 | `MigrationTests.test_preserves_source_counts_and_backup` | [dòng 2818](tests/test_integration.py#L2818) | PASS |
| 129 | `MigrationTests.test_invalid_source_does_not_publish` | [dòng 2876](tests/test_integration.py#L2876) | PASS |

