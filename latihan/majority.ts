export function majorityElement(nums: number[]): number {
    let numbers: { val: number, qty: number }[] = []

    for (const n of nums) {
        let isFound = false;

        for (const item of numbers) {
            if (item.val === n) {
                item.qty++;
                isFound = true;
                break;
            }
        }
        if (!isFound) {
            numbers.push({ val: n, qty: 1 })
        }
    }

    for(const item of numbers){
        if(item.qty >= nums.length / 2){
            return item.val;
        }
    }
    throw new Error('Tidak ada majority element');
};

console.log(majorityElement([1,3,2,1]));
