/**
 * 分页逻辑Behavior
 * 
 * 提供列表分页的通用逻辑
 */

interface PaginationState {
  page: number;
  pageSize: number;
  total: number;
  loading: boolean;
  hasMore: boolean;
}

Behavior({
  data: {
    pagination: {
      page: 1,
      pageSize: 10,
      total: 0,
      loading: false,
      hasMore: true
    } as PaginationState
  },

  methods: {
    /**
     * 初始化分页
     * @param pageSize 每页数量
     */
    initPagination(pageSize: number = 10) {
      this.setData({
        pagination: {
          page: 1,
          pageSize,
          total: 0,
          loading: false,
          hasMore: true
        }
      });
    },

    /**
     * 设置分页数据
     * @param total 总数
     * @param listLength 当前列表长度
     */
    setPaginationData(total: number, listLength: number) {
      const pagination = this.data.pagination;
      const hasMore = listLength < total;
      
      this.setData({
        pagination: {
          ...pagination,
          total,
          hasMore,
          loading: false
        }
      });
    },

    /**
     * 加载下一页
     */
    loadNextPage() {
      const pagination = this.data.pagination;
      if (pagination.loading || !pagination.hasMore) {
        return;
      }

      this.setData({
        pagination: {
          ...pagination,
          page: pagination.page + 1,
          loading: true
        }
      });

      // 触发加载事件，由页面实现具体加载逻辑
      this.triggerEvent("loadPage", {
        page: pagination.page + 1,
        pageSize: pagination.pageSize
      });
    },

    /**
     * 刷新列表（重置到第一页）
     */
    refreshList() {
      const pagination = this.data.pagination;
      this.setData({
        pagination: {
          ...pagination,
          page: 1,
          loading: true,
          hasMore: true
        }
      });

      this.triggerEvent("refresh", {
        page: 1,
        pageSize: pagination.pageSize
      });
    },

    /**
     * 设置加载状态
     * @param loading 是否加载中
     */
    setLoading(loading: boolean) {
      const pagination = this.data.pagination;
      this.setData({
        pagination: {
          ...pagination,
          loading
        }
      });
    }
  }
});
