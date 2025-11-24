


export function createPageUrl(pageName: string) {
    // Convert camelCase to kebab-case
    return '/' + pageName
        .replace(/([a-z])([A-Z])/g, '$1-$2')  // Add dash between lowercase and uppercase
        .toLowerCase()
        .replace(/ /g, '-');
}