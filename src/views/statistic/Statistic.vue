<script setup>
import { ref, computed, onMounted } from 'vue';
import { getCaseCategoryStatistics, getLawyerCaseCount } from '@/api/case';
import * as echarts from 'echarts'; 



var option2 = computed(() => {
    // 构建数据源
    const source = [['score', 'amount', 'product']];
    lawyerCaseData.value.forEach((item, index) => {
        source.push([index + 1, item.caseCount, item.lawyerName]);
    });
    
    return {
        title: {
            text: '律师受理案件数量'
        },
        dataset: {
            source: source
        },
        xAxis: {},
        yAxis: { type: 'category' },
        series: [
            {
                type: 'bar',
                encode: {
                    // 将 "amount" 列映射到 X 轴。
                    x: 'amount',
                    // 将 "product" 列映射到 Y 轴。
                    y: 'product'
                },
                label: {
                    show: true,
                    position: 'right',
                }
            }

        ]
    }

});


// 案件分类统计数据
const caseCategoryData = ref({
    criminalCaseCount: 0,
    civilCaseCount: 0,
    administrativeCaseCount: 0
});

// 律师案件统计数据
const lawyerCaseData = ref([]);

const option3 = computed(() => {
    return {
        title: {
            text: '案件分类数量'
        },
        xAxis: {
            data: ['刑事案件', '民事案件', '行政案件']
        },
        yAxis: {},
        series: [
            {
                label: {
                    show: true,
                    position:'top'
                },
                type: 'bar',
                data: [caseCategoryData.value.criminalCaseCount, caseCategoryData.value.civilCaseCount, caseCategoryData.value.administrativeCaseCount],
                itemStyle: {
                    color: function (params) {
                        // 根据数据索引返回不同的颜色
                        var colorList = ['#c23531', '#2f4554', '#61a0a8', '#d48265', '#91c7ae', '#749f83', '#ca8622'];
                        return colorList[params.dataIndex];
                    }
                }
            },

        ]
    }

});

// 获取案件分类统计数据
const fetchCaseCategoryStatistics = async () => {
    try {
        console.log('开始获取案件分类统计数据...');
        const response = await getCaseCategoryStatistics();
        console.log('API响应完整内容:', response);
        console.log('response.data:', response.data);
        
        if (response.data.code === 1 && response.data.data) {
            console.log('条件满足，更新数据');
            caseCategoryData.value = response.data.data;
            console.log('更新后的 caseCategoryData:', caseCategoryData.value);
        } else {
            console.log('条件不满足，code:', response.data.code, 'data:', response.data.data);
        }
    } catch (error) {
        console.error('获取案件分类统计数据失败:', error);
    }
};

// 获取律师案件统计数据
const fetchLawyerCaseCount = async () => {
    try {
        console.log('开始获取律师案件统计数据...');
        const response = await getLawyerCaseCount();
        console.log('API响应完整内容:', response);
        console.log('response.data:', response.data);
        
        if (response.data.code === 1 && response.data.data) {
            console.log('条件满足，更新数据');
            lawyerCaseData.value = response.data.data;
            console.log('更新后的 lawyerCaseData:', lawyerCaseData.value);
        } else {
            console.log('条件不满足，code:', response.data.code, 'data:', response.data.data);
        }
    } catch (error) {
        console.error('获取律师案件统计数据失败:', error);
    }
};

// 组件挂载时获取数据
onMounted(() => {
    fetchCaseCategoryStatistics();
    fetchLawyerCaseCount();
});

const option4 = computed(() => {
    return {
        title: {
            text: '客户地区数据统计'
        },
        series: [
            {
                label: {
                    show: true,
                    formatter: function (params) {
                        // 返回名称、值和保留一位小数的百分比
                        return `${params.name}: ${(params.percent).toFixed(1)}%`;
                    }
                },
                type: 'pie',
                data: [
                    {
                        value: 9856,
                        name: '山东省'
                    },
                    {
                        value: 4582,
                        name: '河南省'
                    },
                    {
                        value: 7953,
                        name: '河北省'
                    },
                    {
                        value: 5899,
                        name: '山西省'
                    },
                    {
                        value: 7856,
                        name: '江西省'
                    }
                ],
                roseType: 'area'
            }
        ]
    }

})
</script>

<template>
    <el-row :gutter="20">
        <el-col :span="12">
            <el-card class="card1">
                <e-charts class="chart" :option="option2" />
            </el-card>
        </el-col>
        <el-col :span="12">
            <el-card class="card1">
                <e-charts class="chart" :option="option3" />
            </el-card>
        </el-col>
    </el-row>
    <br>
    <el-row :gutter="20">
        <el-col :span="12">
            <el-card class="card1">
                <e-charts class="chart" :option="option4" />
            </el-card>
        </el-col>
    </el-row>

</template>

<style lang="scss">
.card1 {
    height: 450px;
    width: 600px;
}

.chart {
    width: 550px;
    height: 400px;
}
</style>