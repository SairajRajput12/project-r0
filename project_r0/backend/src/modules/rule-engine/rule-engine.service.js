import ruleRepository from "./rule-engine.repository.js";

const ruleService = {
    /**
     * Create a new performance rule
     */
    createRule: async (ruleData) => {
        // Business logic (e.g., check if a rule with this name already exists)
        return await ruleRepository.addRule(ruleData);
    },

    /**
     * Update an existing rule by ID
     */
    updateRule: async (id, updateData) => {
        if (!id) throw new Error("Rule ID is required for updates.");
        
        // Ensure we pass the expected array structure [id, data] to your repository
        return await ruleRepository.updateRule([id, updateData]);
    },

    /**
     * Fetch all rules
     * Note: Your repository is currently pointing to 'notes' table for this.
     */
    getAllRules: async () => {
        const rules = await ruleRepository.getRules();
        if (!rules) return [];
        return rules;
    },

    /**
     * Delete a rule by ID
     */
    deleteRule: async (id) => {
        if (!id) throw new Error("Rule ID is required for deletion.");
        
        return await ruleRepository.removeRule(id);
    }
};

export default ruleService;