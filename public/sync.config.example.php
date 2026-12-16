<?php
/**
 * Copy this file to sync.config.php on your web host (alongside sync.php)
 * and set your tenant sync secret, or define NV_SYNC_SECRET in server env.
 */
if (!defined('NV_SYNC_SECRET')) {
    define('NV_SYNC_SECRET', 'REPLACE_WITH_NV_SYNC_SECRET');
}
