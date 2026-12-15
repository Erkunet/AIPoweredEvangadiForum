/**
 * Profile Service Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { apiClient, } from '../core/api.client.js';
export const profileService = {
    /**
     * Get for this module's workflow.
     */
    async get() {
        const { data } = await apiClient.get('/api/profile');
        return data.user;
    },
    /**
     * Update for this module's workflow.
     */
    async update(payload) {
        const { data } = await apiClient.patch('/api/profile', payload);
        return data.user;
    },
    /**
     * Change Password for this module's workflow.
     */
    async changePassword(payload) {
        const { data } = await apiClient.patch('/api/profile/password', payload);
        return data.data;
    },
};
