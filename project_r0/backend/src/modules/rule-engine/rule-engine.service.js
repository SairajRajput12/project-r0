import ruleRepository from "./rule-engine.repository.js";
import { AppError } from "../../shared/utils/error.js";

const ruleService = {
    /**
     * Create a new performance rule
     */
    createRule: async (ruleData) => {
        // 400 Bad Request: Validate required data
        if (!ruleData || Object.keys(ruleData).length === 0) {
            throw new AppError("Rule data is required.", 400);
        }

        /* 
        // 409 Conflict: Example of checking if a rule already exists
        const existingRule = await ruleRepository.findByName(ruleData.name);
        if (existingRule) {
            throw new AppError("A rule with this name already exists.", 409);
        }
        */

        return await ruleRepository.addRule(ruleData);
    },

    /**
     * Update an existing rule by ID
     */
    updateRule: async (id, updateData) => {
        // 400 Bad Request: Missing ID or update payload
        if (!id) throw new AppError("Rule ID is required for updates.", 400);
        if (!updateData) throw new AppError("Update data is required.", 400);
        
        const updatedRule = await ruleRepository.updateRule([id, updateData]);
        
        // 404 Not Found: The ID doesn't exist in the database
        if (!updatedRule) {
            throw new AppError(`Rule with ID ${id} not found.`, 404);
        }

        return updatedRule;
    },

    /**
     * Fetch all rules
     */
    getAllRules: async () => {
        const rules = await ruleRepository.getRules();
        
        // Returning an empty array for 0 results is standard practice (200 OK)
        // No need to throw an error here unless the DB actually fails (which throws a 500 automatically)
        if (!rules) return [];
        return rules;
    },

    /**
     * Delete a rule by ID
     */
    deleteRule: async (id) => {
        // 400 Bad Request: Missing ID
        if (!id) throw new AppError("Rule ID is required for deletion.", 400);
        
        const deletedRule = await ruleRepository.removeRule(id);

        // 404 Not Found: The ID doesn't exist in the database
        if (!deletedRule) {
            throw new AppError(`Rule with ID ${id} not found.`, 404);
        }

        return deletedRule;
    }
};

export default ruleService;